use std::{collections::HashSet, sync::Arc};

use chrono::{DateTime, Datelike, Days, Utc};
use futures_util::join;
use redis::{aio::MultiplexedConnection, AsyncCommands, IntoConnectionInfo, RedisError};
use shared::Cluster;
use tokio::sync::RwLock;

use crate::{
    mem_cache::MemoryCache,
    polygon::{models::PolygonAggsResult, PolygonAPI},
};

pub struct DataService {
    cache: MemoryCache<Vec<PolygonAggsResult>>,
    stocks: Arc<RwLock<HashSet<String>>>,
    indices: Arc<RwLock<HashSet<String>>>,
    redis: Option<MultiplexedConnection>,
    polygon: PolygonAPI,
}

impl DataService {
    pub async fn new(polygon_api_key: String, redis_url: String) -> Arc<RwLock<Self>> {
        let mut con_info: redis::ConnectionInfo = redis_url.into_connection_info().unwrap();
        // con_info.addr.set_danger_accept_invalid_hostnames(true);
        match con_info.addr {
            redis::ConnectionAddr::TcpTls {
                host,
                port,
                tls_params,
                ..
            } => {
                con_info.addr = redis::ConnectionAddr::TcpTls {
                    host: host.clone(),
                    port: port.clone(),
                    insecure: true,
                    tls_params: tls_params.clone(),
                };
            }
            _ => {}
        }

        let client = redis::Client::open(con_info).unwrap();
        let con = client.get_multiplexed_async_connection().await;
        let con = match con {
            Ok(con) => Some(con),
            Err(e) => {
                error!("Error connecting to redis: {e}");
                None
            }
        };

        let stocks = Arc::new(RwLock::new(HashSet::new()));
        let indices = Arc::new(RwLock::new(HashSet::new()));
        let service = Arc::new(RwLock::new(DataService {
            polygon: PolygonAPI::new(polygon_api_key.clone()),
            cache: MemoryCache::default(),
            redis: con,
            stocks: stocks.clone(),
            indices: indices.clone(),
        }));

        service.read().await.spawn_ticker_list_job().await;
        service
    }

    async fn spawn_ticker_list_job(&self) {
        let polygon = self.polygon.clone();
        let stocks = self.stocks.clone();
        let indices = self.indices.clone();
        let redis = self.redis.clone();

        // run once blocking as we need it initially, then run every 24hrs
        ticker_list_job(
            redis.clone(),
            polygon.clone(),
            stocks.clone(),
            indices.clone(),
        )
        .await;
        tokio::spawn(async move {
            loop {
                tokio::time::sleep(tokio::time::Duration::from_secs(60 * 60 * 24)).await;
                ticker_list_job(
                    redis.clone(),
                    polygon.clone(),
                    stocks.clone(),
                    indices.clone(),
                )
                .await;
            }
        });
    }

    pub async fn asset_type(&self, symbol: &String) -> Option<Cluster> {
        if self.indices.read().await.contains(&format!("I:{}", symbol)) {
            return Some(Cluster::Indices);
        } else if self.stocks.read().await.contains(symbol) {
            return Some(Cluster::Stocks);
        }
        return None;
    }

    // pub fn add_index_prefix(&self, symbol: String) -> String {
    //     format!("I:{}", symbol)
    // }

    pub async fn historical_stock_bars(
        &mut self,
        symbol: &String,
        interval: String,
        from_date: Option<i64>,
    ) -> Option<Vec<PolygonAggsResult>> {
        let asset_type = self.asset_type(&symbol).await;
        if asset_type.is_none() {
            return None;
        }

        match parse_interval(interval) {
            Some(interval) => {
                info!("size in mb: {}", self.cache.get_size_mb());

                let unix_now = Utc::now();
                let (multiplier, timespan, from, to) = (
                    interval.0,
                    interval.1,
                    sub_days_from_unix_ms(unix_now, interval.2 as u64),
                    unix_now.timestamp_millis(),
                );

                let symbol = PolygonAPI::format_symbol(&symbol, &asset_type.unwrap());

                let cache_key = format!("{}{}{}", symbol, multiplier, timespan);
                let result = match self.cache.get(cache_key.as_str()) {
                    None => {
                        // if not cached, fetch from polygon

                        let candles = self
                            .polygon
                            .fetch_candles(symbol, multiplier, timespan, from, to)
                            .await;
                        match candles {
                            Some(candles) => {
                                self.cache.set(cache_key, candles.clone());
                                Some(candles)
                            }
                            None => None,
                        }
                    }
                    Some(item) => {
                        // if cached, only fetch the bars we need
                        let from = item.last().unwrap().t;

                        // if the time difference between the last bar and now is less than 1min (polygons agg window), don't fetch just return
                        if to - from < (60 * 1000) as i64 {
                            return Some(item.clone());
                        }

                        let new_candles = self
                            .polygon
                            .fetch_candles(symbol, multiplier, timespan, from, to)
                            .await;
                        match new_candles {
                            Some(new_candles) => {
                                if new_candles.len() > 1 {
                                    // info!("got new candles {:?}", new_candles);

                                    let item = item.clone();

                                    let end_idx = item
                                        .iter()
                                        .position(|bar| bar.t == new_candles[0].t)
                                        .unwrap();

                                    let mut combined_candles = item[0..end_idx].to_vec();
                                    combined_candles.extend(new_candles.clone());

                                    self.cache.set(cache_key, combined_candles.clone());

                                    Some(combined_candles)
                                } else {
                                    Some(item.clone())
                                }
                            }
                            None => Some(item.clone()),
                        }
                    }
                };

                match result {
                    Some(candles) => {
                        if from_date.is_none() {
                            Some(candles)
                        } else {
                            let from_date = from_date.unwrap() * 1000;
                            let start_candle =
                                candles.iter().position(|candle| candle.t >= from_date);

                            match start_candle {
                                Some(start_candle) => Some(candles[start_candle..].to_vec()),
                                None => None,
                            }
                        }
                    }
                    None => None,
                }
            }
            None => None,
        }
    }
}

fn sub_days_from_unix_ms(dt: DateTime<Utc>, days: u64) -> i64 {
    let mut date = dt
        .checked_sub_days(Days::new(days))
        .unwrap()
        .date_naive()
        .and_hms_opt(0, 0, 0)
        .unwrap();

    if days > 5 * 365 {
        date = date.with_month(1).unwrap().with_day(1).unwrap();
    }

    date.and_utc().timestamp_millis()
}

fn parse_interval(interval: String) -> Option<(u8, String, u16)> {
    match interval.as_str() {
        "1m" => Some((1, "minute".into(), 10)),
        "5m" => Some((5, "minute".into(), 10)),
        "15m" => Some((15, "minute".into(), 60)),
        "1h" => Some((1, "hour".into(), 15)),
        "1D" => Some((1, "day".into(), 5 * 365)),
        "1W" => Some((1, "week".into(), 5 * 365)),
        "1M" => Some((1, "month".into(), 10 * 365)),
        "3M" => Some((3, "month".into(), 20 * 365)),
        "6M" => Some((6, "month".into(), 20 * 365)),
        "1Y" => Some((1, "year".into(), 20 * 365)),
        _ => None,
    }
}

// runs on startup, and every 24 hrs
async fn ticker_list_job(
    mut redis: Option<MultiplexedConnection>,
    polygon: PolygonAPI,
    stocks_set: Arc<RwLock<HashSet<String>>>,
    indices_set: Arc<RwLock<HashSet<String>>>,
) {
    if let Some(redis) = &mut redis {
        let cached_lists: Result<String, RedisError> = redis.get("polygon-ticker-lists").await;

        if let Ok(cached_lists) = cached_lists {
            let parsed_lists =
                serde_json::from_str::<(HashSet<String>, HashSet<String>)>(cached_lists.as_str());
            if let Ok((cached_stocks, cached_indices)) = parsed_lists {
                info!("Loaded cached ticker lists");
                let mut stocks = stocks_set.write().await;
                *stocks = cached_stocks;
                let mut indices = indices_set.write().await;
                *indices = cached_indices;
                return;
            }
        }
    }

    info!("Fetching new ticker lists");

    let new_stocks = polygon.fetch_symbol_list(Cluster::Stocks);
    let new_indices = polygon.fetch_symbol_list(Cluster::Indices);

    let (new_stocks, new_indices) = join!(new_stocks, new_indices);

    if let (Some(new_stocks), Some(new_indices)) = (new_stocks, new_indices) {
        let serialized_lists =
            serde_json::to_string(&(new_stocks.clone(), new_indices.clone())).unwrap();

        if let Some(redis) = &mut redis {
            let _: () = redis
                .set_ex("polygon-ticker-lists", serialized_lists, 60 * 60 * 24)
                .await
                .unwrap();
        }

        let mut stocks = stocks_set.write().await;
        *stocks = new_stocks;

        let mut indices = indices_set.write().await;
        *indices = new_indices;
    }
}
