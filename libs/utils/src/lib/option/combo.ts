// import { OPTION_STRATEGY_TEMPLATE_MAP, OptionStrategy } from '@optionswatch/common';
// import { OptionKeyFields, OptionTradeSingle } from './single';
// import { OptionLegDetails, OptionLegDetailsMap, OptionLegTrait } from '@optionswatch/common';
// import { getInitialStrikeValues, parseOptionLeg } from './leg';

// export class OptionTradeCombo {
//     ticker: string;
//     expirationDate: string;
//     optionStrategy: OptionStrategy;
//     trades: Array<OptionTradeSingle>;
//     legDetailsMap: { calls: OptionLegDetailsMap; puts: OptionLegDetailsMap };

//     constructor(args: {
//         ticker: string;
//         expirationDate: string;
//         optionStrategy: OptionStrategy;
//         lastPrice: number;
//         strikes: Array<number>;
//         tradeQuery?: string;
//     }) {
//         const { ticker, expirationDate, optionStrategy, lastPrice, strikes, tradeQuery } = args;
//         if (tradeQuery) {
//             this.initFromTradeQuery({ ticker, expirationDate, optionStrategy, tradeQuery });
//         } else {
//             this.initDefaults({ ticker, expirationDate, optionStrategy, lastPrice, strikes });
//         }
//     }

//     getTemplateTrades(optionStrategy: OptionStrategy) {
//         if (!Object.values(OptionStrategy).includes(optionStrategy)) {
//             throw new Error(`Option strategy [${optionStrategy}] is not valid`);
//         }
//         return OPTION_STRATEGY_TEMPLATE_MAP[optionStrategy];
//     }

//     initDefaults(args: {
//         ticker: string;
//         expirationDate: string;
//         optionStrategy: OptionStrategy;
//         lastPrice: number;
//         strikes: Array<number>;
//     }) {
//         const { ticker, expirationDate, optionStrategy, strikes, lastPrice } = args;
//         const templateTrades = this.getTemplateTrades(optionStrategy);
//         const numTrades = templateTrades.length;
//         const tradeStrikes = getInitialStrikeValues({ lastPrice, numTrades, strikes });
//         const trades = templateTrades.map((template, index) => {
//             const { callOrPut, buyOrSell, contractIncrement } = template;
//             const strike = tradeStrikes[index];
//             return new OptionTradeSingle({
//                 ticker,
//                 expirationDate,
//                 callOrPut,
//                 strike,
//                 buyOrSell,
//                 contractIncrement,
//                 contracts: contractIncrement
//             });
//         });

//         this.ticker = ticker;
//         this.expirationDate = expirationDate;
//         this.optionStrategy = optionStrategy;
//         this.trades = trades;
//     }

//     toOptionSymbolArray(): Array<string> {
//         return this.trades.map((trade) => trade.toOptionSymbol());
//     }

//     getTradesKeyInfo(): Array<OptionKeyFields> {
//         return this.trades.map((trade) => trade.getKeyFields());
//     }

//     populateDetails(legArr: OptionLegDetails[]) {
//         const emptyMap = { calls: {}, puts: {} } as { calls: OptionLegDetailsMap; puts: OptionLegDetailsMap };
//         const map = legArr.reduce((acc, leg) => {
//             if (leg.contractType === 'P') {
//                 acc.puts[leg.strike.toFixed(2)] = leg;
//             } else {
//                 acc.calls[leg.strike.toFixed(2)] = leg;
//             }
//             return acc;
//         }, emptyMap);
//         this.legDetailsMap = map;
//         this.trades.forEach((trade) => trade.populateDetails(map));
//     }

//     parseTradeQuery(tradeQuery: string) {
//         return tradeQuery.split('_').map(parseOptionLeg);
//     }

//     isMatchingTrade(
//         templateTrade: OptionLegTrait,
//         parsedTrade: { strike: number; callOrPut: 'call' | 'put'; buyOrSell: 'buy' | 'sell'; contracts: number }
//     ) {
//         if (
//             templateTrade.callOrPut !== parsedTrade.callOrPut ||
//             templateTrade.buyOrSell !== parsedTrade.buyOrSell ||
//             parsedTrade.contracts % templateTrade.contractIncrement !== 0
//         ) {
//             throw new Error('Trade Query does not match Option Startegy trades');
//         }
//     }

//     initFromTradeQuery(args: {
//         ticker: string;
//         expirationDate: string;
//         optionStrategy: OptionStrategy;
//         tradeQuery: string;
//     }) {
//         const { ticker, expirationDate, optionStrategy, tradeQuery } = args;
//         const templateTrades = this.getTemplateTrades(optionStrategy);
//         const trades = this.parseTradeQuery(tradeQuery).map((parsedTrade, index) => {
//             const { strike, callOrPut, buyOrSell, contracts } = parsedTrade;
//             const templateTrade = templateTrades[index];
//             this.isMatchingTrade(templateTrade, parsedTrade);
//             return new OptionTradeSingle({
//                 ticker,
//                 expirationDate,
//                 callOrPut,
//                 strike,
//                 buyOrSell,
//                 contractIncrement: templateTrade.contractIncrement,
//                 contracts
//             });
//         });

//         this.ticker = ticker;
//         this.expirationDate = expirationDate;
//         this.optionStrategy = optionStrategy;
//         this.trades = trades;
//     }

//     getTrades(): Array<OptionTradeSingle> {
//         return this.trades;
//     }

//     addTrade(trade: OptionTradeSingle) {
//         this.trades.push(trade);
//         // Recompute the combo, update strategy
//     }

//     updateTrade(trade: OptionTradeSingle) {
//         // Find the trade in the combo, update it, and recompute the combo
//     }

//     toOldLegFormat() {
//         return this.trades.map((trade) => trade.toOldLegFormat());
//     }
// }
