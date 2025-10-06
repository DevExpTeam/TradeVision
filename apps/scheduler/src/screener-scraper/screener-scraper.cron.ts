import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { l, LogType } from '@optionswatch/common';
import { ScreenerEntity } from '@optionswatch/entities';
import { sleep } from '@optionswatch/utils';
import { isNil } from 'lodash';
import chunk from 'lodash/chunk';
import moment from 'moment-timezone';
import { type DataSource } from 'typeorm';
import { Browser } from '../screener-scraper/entities';
import { IBarChartRecord } from '../screener-scraper/interfaces';
import {
    daysSince,
    daysTo,
    getHeaders,
    getParams,
    makeBarchartAPIRequest,
    parseFloat,
    parseSymbolCode,
    processName
} from '../utils';
import { isMarketOpened } from '../utils/market';
import { getXsrfToken } from './entities/Browser';
import { FirestoreService } from '@optionswatch/shared';

@Injectable()
export class ScreenerScraper {
    constructor(
        @InjectDataSource() readonly dataSource: DataSource,
        private readonly firestoreService: FirestoreService
    ) {}
    async runTask(browser: Browser) {
        l(LogType.SCRAPER, '******** Removing old records ... ********');
        const queryRunner = this.dataSource.createQueryRunner();
        // await queryRunner.query(
        //     `DELETE from join_watchlist_to_screener
        //     WHERE screener_id IN (
        //       SELECT symbol FROM screener
        //       WHERE "last_updated_date_epoch" < (
        //         SELECT MAX("last_updated_date_epoch") - 36000 FROM screener
        //       )
        //     );`
        // );
        // await queryRunner.query(
        //     `
        //     BEGIN;
        //     DELETE from drawings
        //     WHERE "screenerSymbol" IN (
        //       SELECT symbol FROM screener
        //       WHERE "last_updated_date_epoch" < (
        //         SELECT MAX("last_updated_date_epoch") - 36000 FROM screener
        //       )
        //     );
        //     DELETE from popular_ticker
        //     WHERE "ticker" IN (
        //       SELECT symbol FROM screener
        //       WHERE "last_updated_date_epoch" < (
        //         SELECT MAX("last_updated_date_epoch") - 36000 FROM screener
        //       )
        //     );
        //     DELETE from recent_ticker
        //     WHERE "ticker" IN (
        //       SELECT symbol FROM screener
        //       WHERE "last_updated_date_epoch" < (
        //         SELECT MAX("last_updated_date_epoch") - 36000 FROM screener
        //       )
        //     );
        //     END;
        //     `
        // );

        // await queryRunner.query(
        //     `DELETE FROM screener
        //     WHERE "last_updated_date_epoch" < (SELECT MAX("last_updated_date_epoch") - 36000 FROM screener);`
        // );
        const [results] = await queryRunner.query(
            'SELECT "last_updated_date_epoch", COUNT(1) FROM screener GROUP BY 1 ORDER BY 1;'
        );
        l(LogType.SCRAPER, `Old records removed. [Row Count: ${JSON.stringify(results)}]`);
        const marketWorking = isMarketOpened();
        if (!marketWorking) {
            await this.runScraper(browser);
            l(LogType.SCRAPER, 'FINISHED.');
            l(LogType.SCRAPER, `SUCCESS TIMESTAMP: ${results.last_updated_date_epoch}`);
            l(LogType.SCRAPER, 'Market is closed --> sleep for 2 minutes');
            await sleep(1000 * 2 * 60);
        } else {
            await this.runScraper(browser);
            l(LogType.SCRAPER, 'FINISHED.');
            l(LogType.SCRAPER, `SUCCESS TIMESTAMP: ${results.last_updated_date_epoch}`);
        }
    }

    processRecord(
        rawRecord: IBarChartRecord
    ): Omit<
        ScreenerEntity,
        'updateUpdatedAt' | 'updateCreatedAt' | 'watchlistToScreeners' | 'drawings' | 'recentRecords' | 'popularRecords'
    > {
        if (!rawRecord) return null;
        // if (rawRecord.symbol.includes('IWM')) {
        //     console.log(`********** RAW: ${JSON.stringify(rawRecord)}`)
        // }

        const securityType = parseSymbolCode(rawRecord.symbolCode);
        const daysFromNextDivDate = daysTo(rawRecord.dividendExDate, true);
        const daysSinceLastEpsDate = daysSince(rawRecord.epsDate, false);
        const daysFromNextEpsDate = daysTo(rawRecord.nextEarningsDate, true);
        const marketCap = rawRecord.marketCap !== 0 ? rawRecord.marketCap : null;
        const percentChange = parseFloat(rawRecord.percentChange, true);
        const sector = rawRecord.industryGroup;

        const currentRecord = {
            symbol: rawRecord.symbol.replace('$', ''),
            name: processName(rawRecord.symbolName),
            securityType,
            stockPriceCurrent: rawRecord.lastPrice,
            standardDeviation: rawRecord.standardDeviation,
            optionsVolume: rawRecord.optionsTotalVolume ?? 0,
            putCallOptionsRatio: parseFloat(rawRecord.optionsPutCallVolumeRatio) ?? 0,
            openInterest: rawRecord.optionsTotalOpenInterest ?? 0,
            ivPercentile: parseFloat(rawRecord.optionsImpliedVolatilityPercentile1y, true, 0) ?? 0,
            iv: parseFloat(rawRecord.optionsWeightedImpliedVolatility, true) ?? 0,
            historic30DayVolatility: parseFloat(rawRecord.historicVolatility30d) ?? 0,
            beta: rawRecord.beta,
            weightedAlpha: rawRecord.weightedAlpha,
            daysFromNextDividendDate: daysFromNextDivDate,
            daysSinceLastEarningsDate: daysSinceLastEpsDate,
            daysFromNextEarningsDate: daysFromNextEpsDate,
            marketCap,
            percentChange,
            hasOptions: rawRecord.hasOptions,
            updatedAt: moment().valueOf(),
            sector
        };
        // if (rawRecord.symbol.includes('IWM')) {
        //     console.log(`********** CURRENT: ${JSON.stringify(currentRecord)}`)
        // }

        return {
            symbol: currentRecord.symbol,
            name: currentRecord.name,
            security_type: currentRecord.securityType,
            stock_price_current: currentRecord.stockPriceCurrent,
            standard_deviation: currentRecord.standardDeviation,
            options_volume: currentRecord.optionsVolume,
            put_call_options_ratio: currentRecord.putCallOptionsRatio,
            open_interest: currentRecord.openInterest,
            iv_percentile_1_yr: currentRecord.ivPercentile,
            iv: currentRecord.iv,
            ex_dividend_date_epoch: currentRecord.daysFromNextDividendDate,
            last_earnings_date_epoch: currentRecord.daysSinceLastEarningsDate,
            next_earnings_date_epoch: currentRecord.daysFromNextEarningsDate,
            beta_1_yr: currentRecord.beta,
            weighted_alpha: currentRecord.weightedAlpha,
            percent_change: currentRecord.percentChange,
            market_cap: currentRecord.marketCap,
            historic_30d_volatility: currentRecord.historic30DayVolatility,
            last_updated_date_epoch: currentRecord.updatedAt,
            has_options: currentRecord.hasOptions,
            sector: currentRecord.sector
        };
    }

    async barchartRequest(
        browser: Browser,
        {
            symbol,
            listName,
            isFullStock,
            ascending
        }: { symbol?: string; listName?: string; isFullStock?: boolean; ascending?: boolean }
    ) {
        let globalTotal = 0;
        let globalCount = 0;
        let page = 1;
        let attempts = 0;
        const MAX_ATTEMPTS = 6;
        const records = [];
        const cookies = await browser.getCookies();
        const xsrfToken = getXsrfToken(cookies);

        while ((!globalTotal || globalCount < globalTotal) && page < 20 && attempts <= MAX_ATTEMPTS) {
            const headers = getHeaders(xsrfToken);
            const params = getParams(page, 1000, { symbol, listName, isFullStock, ascending });
            headers.Cookie = cookies
                .filter((c) => c.name === 'laravel_token')
                .map((cookie) => `${cookie.name}=${cookie.value}`)
                .join('; ');

            try {
                // const proxy = getProxy();
                // proxy,
                const { data } = await makeBarchartAPIRequest(headers, params);
                if ((isNil(data?.total) || isNil(data?.count)) && page > 1) {
                    l(LogType.SCRAPER, `BARCHART REQUEST FAILED | DATA: ${data}`);
                    break;
                }
                const currentTotal = data.total;
                const currentCount = data.count;

                if (globalTotal && globalCount) {
                    globalCount += currentCount;
                } else {
                    globalTotal += currentTotal;
                    globalCount += currentCount;
                }
                l(
                    LogType.SCRAPER,
                    `BARCHART REQUEST SUCCESSFUL | PAGE: ${page} | ${globalCount} / ${globalTotal} RECORDS`
                );

                const currentList = data.data || [];

                for (const record of currentList) {
                    const processedRecord = this.processRecord(record.raw);
                    records.push(processedRecord);
                }
                page++;
            } catch (e) {
                if (attempts >= MAX_ATTEMPTS) {
                    throw new Error(`BARCHART REQUEST FAILED: MAX ATTEMPTS REACHED #${attempts}`);
                }
                if (attempts >= 1) {
                    // So the next attempt will reload the cookies
                    browser.clearCookies();
                }
                l(LogType.SCRAPER, `[ERROR] BARCHART REQUEST: ATTEMPT #${attempts} - ${e as string}`);
                attempts++;
            }
        }
        return records;
    }

    async runScraper(browser: Browser) {
        l(LogType.SCRAPER, 'Start running scraper....');

        l(LogType.SCRAPER, '------ CUSTOM TICKERS------');
        const customTickerResults = await this.barchartRequest(browser, {
            symbol: '$XSP'
        });
        l(LogType.SCRAPER, '------ FULL STOCK PART 1 ------');
        const stockEtfResults = await this.barchartRequest(browser, {
            isFullStock: true,
            ascending: true
        });
        l(LogType.SCRAPER, '------ FULL STOCK PART 2 ------');
        const stockEtfResultsTwo = await this.barchartRequest(browser, {
            isFullStock: true,
            ascending: false
        });

        l(LogType.SCRAPER, '------ INDICES ------');
        const indicesResults = await this.barchartRequest(browser, {
            listName: 'stocks.indices.us'
        });

        l(LogType.SCRAPER, '----- ALL SCRAPING DONE -----');

        const all = [...customTickerResults, ...stockEtfResults, ...stockEtfResultsTwo, ...indicesResults].filter(
            (i) => i
        );

        l(LogType.SCRAPER, `----- SCRAPED LENGTH: ${all.length}`);
        if (all.length) {
            const screenerRepository = this.dataSource.getRepository<ScreenerEntity>(ScreenerEntity);

            const screenerRecords = all.flatMap((record) => {
                if (record.symbol.endsWith('.W')) {
                    return [];
                }
                const screenerRecord = new ScreenerEntity();
                Object.assign(screenerRecord, record);

                return [screenerRecord];
            });

            l(LogType.SCRAPER, `----- WRITING TO DB ----- ${JSON.stringify(screenerRecords[0])}`);
            const chunks = chunk(screenerRecords, 1000);
            let counter = 0;

            // Write to PostgreSQL
            const pgStart = Date.now();
            await Promise.all(
                chunks.map(async (chunk) => {
                    return await screenerRepository.upsert(chunk, ['symbol']).then(() => {
                        counter += chunk.length;
                        l(LogType.SCRAPER, `----- WROTE ${counter} RECORDS TO POSTGRES -----`);
                    });
                })
            );
            const pgTimeSeconds = ((Date.now() - pgStart) / 1000).toFixed(2);
            l(LogType.SCRAPER, `PostgreSQL write took ${pgTimeSeconds}s`);
        }
        l(LogType.SCRAPER, 'Finished scraper work');
    }
}
