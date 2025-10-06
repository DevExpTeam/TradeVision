use chrono::NaiveDate;
use models::{
    PolygonAggsResult, PolygonApiResponse, PolygonSnapshotResult, PolygonTickerChangesResult,
    PolygonTickersResult,
};
use reqwest::header::{HeaderMap, AUTHORIZATION};
use serde::de::DeserializeOwned;
use shared::Cluster;
use std::{collections::HashSet, io::BufReader};

pub mod models;

#[derive(Clone)]
pub struct PolygonAPI {
    client: reqwest::Client,
}

struct TickerPeriod {
    ticker: String,
    from: i64,
    to: i64,
}

impl PolygonAPI {
    pub fn new(api_key: String) -> Self {
        let mut headers = HeaderMap::new();
        headers.insert(
            AUTHORIZATION,
            format!("Bearer {}", api_key).parse().unwrap(),
        );

        let client = reqwest::Client::builder()
            .default_headers(headers)
            .build()
            .unwrap();

        Self { client }
    }
    async fn polygon_fetch<T>(
        &self,
        url: String,
    ) -> Result<PolygonApiResponse<T>, serde_json::Error>
    where
        T: DeserializeOwned,
    {
        let response = self.client.get(url).send().await.unwrap();
        let bytes = response.bytes().await.unwrap();
        let reader = BufReader::new(bytes.as_ref());
        serde_json::from_reader::<_, PolygonApiResponse<T>>(reader)
    }

    pub fn format_symbol(symbol: &String, asset_type: &Cluster) -> String {
        match asset_type {
            Cluster::Stocks => symbol.clone(),
            Cluster::Indices => format!("I:{}", symbol),
        }
    }

    pub async fn fetch_symbol_list(&self, cluster: Cluster) -> Option<HashSet<String>> {
        let url = format!(
            "https://api.polygon.io/v3/reference/tickers?market={cluster}&active=true&order=asc&limit=1000&sort=ticker"
        );

        info!("fetching symbol list for {cluster}");

        match self.polygon_fetch::<Vec<PolygonTickersResult>>(url).await {
            Ok(response) => match response.results {
                Some(results) => {
                    let mut ticker_list = HashSet::new();

                    for result in results {
                        ticker_list.insert(result.ticker);
                    }

                    let mut next_url = response.next_url;

                    while let Some(url) = next_url {
                        match self.polygon_fetch::<Vec<PolygonTickersResult>>(url).await {
                            Ok(response) => match response.results {
                                Some(results) => {
                                    info!("got next list {}", results.len());
                                    for result in results {
                                        ticker_list.insert(result.ticker);
                                    }
                                    next_url = response.next_url;
                                }
                                None => {
                                    info!("no more results");
                                    next_url = None;
                                }
                            },
                            Err(e) => {
                                error!("Failed to fetch indicies list: {e}");
                                next_url = None;
                            }
                        }
                    }
                    Some(ticker_list)
                }
                None => {
                    error!("Failed to fetch indicies list");
                    return None;
                }
            },
            Err(e) => {
                error!("Failed to fetch indicies list: {e}");
                return None;
            }
        }
    }

    async fn fetch_ticker_change_events(
        &self,
        symbol: &String,
        start_unix: i64,
        end_unix: i64,
    ) -> Vec<TickerPeriod> {
        let url = format!(
            "https://api.polygon.io/vX/reference/tickers/{symbol}/events?types=ticker_change"
        );

        let default_events = vec![TickerPeriod {
            ticker: symbol.into(),
            from: start_unix,
            to: end_unix,
        }];

        match self.polygon_fetch::<PolygonTickerChangesResult>(url).await {
            Ok(response) => match response.results {
                Some(results) => {
                    let events = results.events;
                    if events.len() <= 1 {
                        return default_events;
                    }

                    let mut events = events
                        .iter()
                        .map(|event| {
                            let date = NaiveDate::parse_from_str(&event.date, "%Y-%m-%d")
                                .unwrap()
                                .and_hms_opt(0, 0, 0)
                                .unwrap()
                                .and_utc()
                                .timestamp_millis();
                            let ticker = event.ticker_change.ticker.clone();
                            (ticker, date)
                        })
                        .collect::<Vec<(String, i64)>>();

                    events.sort_by(|a, b| a.1.cmp(&b.1));

                    let last_event = events.last().unwrap();

                    if last_event.1 < start_unix {
                        return default_events;
                    }

                    let mut periods = vec![];

                    for i in 0..events.len() {
                        let current_event = &events[i];

                        if i == 0 {
                            // First event
                            let next_date = events[i + 1].1;
                            periods.push(TickerPeriod {
                                ticker: current_event.0.clone(),
                                from: start_unix,
                                to: next_date,
                            });
                        } else if i == events.len() - 1 {
                            // Last event
                            periods.push(TickerPeriod {
                                ticker: current_event.0.clone(),
                                from: current_event.1,
                                to: end_unix,
                            });
                        } else {
                            // Middle events
                            let next_date = events[i + 1].1;
                            periods.push(TickerPeriod {
                                ticker: current_event.0.clone(),
                                from: current_event.1,
                                to: next_date,
                            });
                        }
                    }

                    return periods;
                }
                None => {
                    warn!("Failed to fetch {symbol} change events");
                }
            },
            Err(e) => {
                warn!("Failed to fetch {symbol} change events: {e}");
            }
        }

        return default_events;
    }

    pub async fn fetch_candles(
        &self,
        symbol: String,
        multiplier: u8,
        timespan: String,
        from: i64,
        to: i64,
    ) -> Option<Vec<PolygonAggsResult>> {
        let ticker_periods = self.fetch_ticker_change_events(&symbol, from, to).await;

        let mut final_results = vec![];

        for period in ticker_periods {
            let symbol = period.ticker;
            let from = period.from;
            let to = period.to;

            let url = format!(
                "https://api.polygon.io/v2/aggs/ticker/{symbol}/range/{multiplier}/{timespan}/{from}/{to}?limit=50000",
            );

            let results = match self.polygon_fetch::<Vec<PolygonAggsResult>>(url).await {
                Ok(response) => response.results,
                Err(e) => {
                    error!("Failed to fetch {symbol}: {e}");
                    None
                }
            };

            match results {
                Some(results) => {
                    final_results.extend(results);
                }
                None => {
                    error!("Failed to fetch {symbol}");
                    return None;
                }
            }
        }

        Some(final_results)
    }

    pub async fn fetch_snapshots(
        &self,
        symbols: &Vec<String>,
    ) -> Option<Vec<PolygonSnapshotResult>> {
        let symbols = symbols.join(",");
        let url = format!(
            "https://api.polygon.io/v3/snapshot?ticker.any_of={symbols}&order=asc&limit=250&sort=ticker"
        );

        match self.polygon_fetch::<Vec<PolygonSnapshotResult>>(url).await {
            Ok(response) => match response.results {
                Some(results) => {
                    if results.is_empty() {
                        return None;
                    }
                    Some(results)
                }
                None => None,
            },
            Err(e) => {
                info!("failed to fetch snapshots, {e}");
                None
            }
        }
    }
}
