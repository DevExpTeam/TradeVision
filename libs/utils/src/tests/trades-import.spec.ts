import { Broker } from '@optionswatch/common';
import {
    getTrades,
    parseETradeTrades,
    parseFidelityTrades,
    parseMerrilEdgeTrades,
    parseRobinhoodTrades,
    parseSchwabTrades,
    parseTastyTradeTrades,
    parseThinkOrSwimTrades,
    parseWebullTrades
} from '../lib/trades-import';

import * as fs from 'fs';
import * as path from 'path';

describe('Import Trades', () => {
    test('schwab', () => {
        const dataPath = path.resolve(__dirname, 'data/schwab-1.csv');

        const data = fs.readFileSync(dataPath, 'utf-8');

        const parsedData = parseSchwabTrades(data);
        expect(parsedData).toBeTruthy();
        const trades = getTrades(
            parsedData!.map((r) => ({})),
            Broker.SCHWAB
        );

        console.log(
            JSON.stringify(
                trades
                    ?.filter((row) => row.symbol == 'SPY')
                    .map((row) => ({
                        ...row,
                        ts: new Date(row.ts * 1000),
                        executions: row.executions.map((trade) => ({ ...trade, ts: new Date(trade.ts * 1000) }))
                    })),
                null,
                4
            )
        );
    });
    test('thinkorswim', () => {
        const dataPath = path.resolve(__dirname, 'data/thinkorswim-sample.csv');
        const data = fs.readFileSync(dataPath, 'utf-8');

        const parsedData = parseThinkOrSwimTrades(data, 'Europe/London');
        expect(parsedData).toBeTruthy();
        const trades = getTrades(parsedData!, Broker.THINKORSWIM);
        // return;
        console.log(
            JSON.stringify(
                trades?.map((row) => ({
                    ...row,
                    ts: new Date(row.ts * 1000),
                    executions: row.executions.map((trade) => ({ ...trade, ts: new Date(trade.ts * 1000) }))
                })),
                null,
                4
            )
        );
    });
    test('fidelity', () => {
        const dataPath = path.resolve(__dirname, 'data/fidelity-3.csv');
        const data = fs.readFileSync(dataPath, 'utf-8');

        const parsedData = parseFidelityTrades(data);
        expect(parsedData).toBeTruthy();
        console.log(parsedData);
        const trades = getTrades(parsedData!, Broker.FIDELITY);
        console.log(
            JSON.stringify(
                trades?.map((row) => ({
                    ...row,
                    ts: new Date(row.ts * 1000),
                    executions: row.executions.map((trade) => ({ ...trade, ts: new Date(trade.ts * 1000) }))
                })),
                null,
                4
            )
        );
    });

    test('robinhood', () => {
        const dataPath = path.resolve(__dirname, 'data/robinhood-2.csv');
        const data = fs.readFileSync(dataPath, 'utf-8');

        const parsedData = parseRobinhoodTrades(data);
        expect(parsedData).toBeTruthy();
        const trades = getTrades(parsedData!, Broker.ROBINHOOD);
        console.log(
            JSON.stringify(
                trades
                    ?.filter((t) => t.symbol == 'SOFI')
                    .map((row) => ({
                        ...row,
                        ts: new Date(row.ts * 1000),
                        executions: row.executions.map((trade) => ({ ...trade, ts: new Date(trade.ts * 1000) }))
                    })),
                null,
                4
            )
        );
    });
    test('etrade', () => {
        const dataPath = path.resolve(__dirname, 'data/etrade-1.csv');
        const data = fs.readFileSync(dataPath, 'utf-8');

        const parsedData = parseETradeTrades(data);
        expect(parsedData).toBeTruthy();
        const trades = getTrades(parsedData!, Broker.ETRADE);
        console.log(
            JSON.stringify(
                trades?.map((row) => ({
                    ...row,
                    ts: new Date(row.ts * 1000),
                    executions: row.executions.map((trade) => ({ ...trade, ts: new Date(trade.ts * 1000) }))
                })),
                null,
                4
            )
        );
    });
    test('tastytrade', () => {
        const dataPath = path.resolve(__dirname, 'data/tastytrade-1.csv');
        const data = fs.readFileSync(dataPath, 'utf-8');

        const parsedData = parseTastyTradeTrades(data);
        expect(parsedData).toBeTruthy();
        const trades = getTrades(parsedData!, Broker.ETRADE);
        console.log(
            JSON.stringify(
                trades?.map((row) => ({
                    ...row,
                    ts: new Date(row.ts * 1000),
                    executions: row.executions.map((trade) => ({ ...trade, ts: new Date(trade.ts * 1000) }))
                })),
                null,
                4
            )
        );
    });
    test('merril-edge', () => {
        const dataPath = path.resolve(__dirname, 'data/merril-edge-1.csv');
        const data = fs.readFileSync(dataPath, 'utf-8');

        const parsedData = parseMerrilEdgeTrades(data);
        expect(parsedData).toBeTruthy();
        const trades = getTrades(parsedData!, Broker.ETRADE);
        console.log(
            JSON.stringify(
                trades?.map((row) => ({
                    ...row,
                    ts: new Date(row.ts * 1000),
                    executions: row.executions.map((trade) => ({ ...trade, ts: new Date(trade.ts * 1000) }))
                })),
                null,
                4
            )
        );
    });
    test('webull', () => {
        const dataPath = path.resolve(__dirname, 'data/webull-options.csv');
        const data = fs.readFileSync(dataPath, 'utf-8');

        const parsedData = parseWebullTrades(data);
        expect(parsedData).toBeTruthy();
        const trades = getTrades(parsedData!, Broker.ETRADE);
        console.log(
            JSON.stringify(
                trades?.map((row) => ({
                    ...row,
                    ts: new Date(row.ts * 1000),
                    executions: row.executions.map((trade) => ({ ...trade, ts: new Date(trade.ts * 1000) }))
                })),
                null,
                4
            )
        );
    });
    test('ibkr', () => {
        //     const dataPath = path.resolve(__dirname, 'data/ibkr-tradelog.tlg');
        //     const data = fs.readFileSync(dataPath, 'utf-8');
        //     const parsedData = parseIBKRTrades(data);
        //     expect(parsedData).toBeTruthy();
        //     const trades = getTrades(parsedData!, Broker.INTERACTIVE_BROKERS);
        //     return;
        //     console.log(
        //         JSON.stringify(
        //             trades?.map((row) => ({
        //                 ...row,
        //                 ts: new Date(row.ts),
        //                 executions: row.executions.map((trade) => ({ ...trade, ts: new Date(trade.ts) }))
        //             })),
        //             null,
        //             4
        //         )
        //     );
        // });
        // test('strategies', () => {
        //     const bullPut: Trade = {
        //         ts: 1,
        //         symbol: 'AAPL',
        //         volume: 2,
        //         executions: [
        //             {
        //                 ts: 1,
        //                 quantity: 1,
        //                 price: -100,
        //                 symbol: 'AAPL',
        //                 optionSymbol: 'AAPL 21JUN23 100 P',
        //                 commission: 0
        //             },
        //             {
        //                 ts: 1,
        //                 quantity: -1,
        //                 price: 100,
        //                 symbol: 'AAPL',
        //                 optionSymbol: 'AAPL 21JUN23 120 P',
        //                 commission: 0
        //             }
        //         ],
        //         isOpen: true,
        //         broker: Broker.INTERACTIVE_BROKERS,
        //         assetType: AssetType.OPTION
        //     };
        //     setStrategies(bullPut);
        //     expect(bullPut.executions[0].strategy).toEqual('Bull Put');
        //     const bullCall: Trade = {
        //         ts: 1,
        //         symbol: 'AAPL',
        //         volume: 2,
        //         executions: [
        //             {
        //                 ts: 1,
        //                 quantity: 1,
        //                 price: -100,
        //                 symbol: 'AAPL',
        //                 optionSymbol: 'AAPL 21JUN23 100 C',
        //                 commission: 0
        //             },
        //             {
        //                 ts: 1,
        //                 quantity: -1,
        //                 price: 100,
        //                 symbol: 'AAPL',
        //                 optionSymbol: 'AAPL 21JUN23 120 C',
        //                 commission: 0
        //             }
        //         ],
        //         isOpen: true,
        //         broker: Broker.INTERACTIVE_BROKERS,
        //         assetType: AssetType.OPTION
        //     };
        //     setStrategies(bullCall);
        //     expect(bullCall.executions[0].strategy).toEqual('Bull Call');
        //     const shortStrangle: Trade = {
        //         ts: 1,
        //         symbol: 'AAPL',
        //         volume: 2,
        //         executions: [
        //             {
        //                 ts: 1,
        //                 quantity: -1,
        //                 price: 100,
        //                 symbol: 'AAPL',
        //                 optionSymbol: 'AAPL 21JUN23 100 P',
        //                 commission: 0
        //             },
        //             {
        //                 ts: 1,
        //                 quantity: -1,
        //                 price: 100,
        //                 symbol: 'AAPL',
        //                 optionSymbol: 'AAPL 21JUN23 120 C',
        //                 commission: 0
        //             }
        //         ],
        //         isOpen: true,
        //         broker: Broker.INTERACTIVE_BROKERS,
        //         assetType: AssetType.OPTION
        //     };
        //     setStrategies(shortStrangle);
        //     expect(shortStrangle.executions[0].strategy).toEqual('Short Strangle');
        //     const shortStraddle: Trade = {
        //         ts: 1,
        //         symbol: 'AAPL',
        //         volume: 2,
        //         executions: [
        //             {
        //                 ts: 1,
        //                 quantity: -1,
        //                 price: 100,
        //                 symbol: 'AAPL',
        //                 optionSymbol: 'AAPL 21JUN23 100 P',
        //                 commission: 0
        //             },
        //             {
        //                 ts: 1,
        //                 quantity: -1,
        //                 price: 100,
        //                 symbol: 'AAPL',
        //                 optionSymbol: 'AAPL 21JUN23 100 C',
        //                 commission: 0
        //             }
        //         ],
        //         isOpen: true,
        //         broker: Broker.INTERACTIVE_BROKERS,
        //         assetType: AssetType.OPTION
        //     };
        //     setStrategies(shortStraddle);
        //     expect(shortStraddle.executions[0].strategy).toEqual('Short Straddle');
        //     const ironCondor: Trade = {
        //         ts: 1,
        //         symbol: 'AAPL',
        //         volume: 2,
        //         executions: [
        //             {
        //                 ts: 1,
        //                 quantity: 1,
        //                 price: -100,
        //                 symbol: 'AAPL',
        //                 optionSymbol: 'AAPL 21JUN23 100 P',
        //                 commission: 0
        //             },
        //             {
        //                 ts: 1,
        //                 quantity: -1,
        //                 price: 100,
        //                 symbol: 'AAPL',
        //                 optionSymbol: 'AAPL 21JUN23 110 P',
        //                 commission: 0
        //             },
        //             {
        //                 ts: 1,
        //                 quantity: -1,
        //                 price: 100,
        //                 symbol: 'AAPL',
        //                 optionSymbol: 'AAPL 21JUN23 120 C',
        //                 commission: 0
        //             },
        //             {
        //                 ts: 1,
        //                 quantity: 1,
        //                 price: -100,
        //                 symbol: 'AAPL',
        //                 optionSymbol: 'AAPL 21JUN23 130 C',
        //                 commission: 0
        //             }
        //         ],
        //         isOpen: true,
        //         broker: Broker.INTERACTIVE_BROKERS,
        //         assetType: AssetType.OPTION
        //     };
        //     setStrategies(ironCondor);
        //     expect(ironCondor.executions[0].strategy).toEqual('Iron Condor');
    });
});
