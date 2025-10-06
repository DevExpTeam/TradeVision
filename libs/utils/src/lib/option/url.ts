import {
    AxisOverlayType,
    DEFAULT_TECHNICAL_INDICATOR_MAP,
    LEGS_SEPARATOR,
    NUM_CONTRACTS_UNIT,
    OptionLeg,
    OptionParams,
    OptionUrlQueries,
    ScreenerCol,
    ScreenerRecord,
    StockChartInterval,
    TechnicalIndicatorType
} from '@optionswatch/common';
import _ from 'lodash';
import { ParsedUrlQuery } from 'querystring';
import { parseOptionStrategy, stringifyOptionStrategy } from './base';
import { URLStringToOptionLegs, optionLegsToURLString } from './leg';

export function stringfyOptionLegsUrl(optionLegs: Array<OptionLeg>): string {
    const arr = optionLegs.map((leg) => {
        const { trait, quantity } = leg;
        const buyOrSell = trait?.buyOrSell;
        const callOrPut = trait?.callOrPut;
        const strike = quantity?.strike;
        const contract = quantity?.contracts;
        if (_.isNil(buyOrSell) || _.isNil(callOrPut) || _.isNil(strike)) {
            return null;
        }
        const contractString =
            _.isNil(contract) || contract == NUM_CONTRACTS_UNIT ? '' : Math.round(contract / NUM_CONTRACTS_UNIT);
        const buyOrSellString = buyOrSell === 'buy' ? 'B' : 'S';
        const callOrPutString = callOrPut === 'call' ? 'C' : 'P';
        return `${strike}${callOrPutString}${buyOrSellString}${contractString}`;
    });
    if (arr.includes(null)) {
        return 'N/A';
    }
    return arr.join(LEGS_SEPARATOR);
}

export function isOptionsUrl(queries: ParsedUrlQuery) {
    return 'ticker' in queries;
}

function validateEnum(value: string | undefined, obj: any) {
    if (Object.values(obj).includes(value)) {
        return value;
    }
    return null;
}

export function parseOptionUrlQueries(queries: OptionUrlQueries) {
    // ?ticker=ZIM&expiration=2023-04-14&strategy=bull-put-spread&trades=12.5PB_15CS
    const {
        expiration,
        strategy,
        trades,
        axisOverlay: axisOverlayQuery,
        indicators,
        interval: intervalQuery,
        commission,
        roundTrip
    } = queries;

    const optionStrategy = strategy ? parseOptionStrategy(strategy) : undefined;
    const expirationDate = expiration ?? undefined;
    const interval = validateEnum(intervalQuery, StockChartInterval);
    const axisOverlay = validateEnum(axisOverlayQuery, AxisOverlayType);
    const rawLegs = trades ? URLStringToOptionLegs(trades) : null;

    const indicatorSwitch =
        indicators !== 'false'
            ? indicators?.split(',').reduce((acc, indicator) => {
                  if (Object.values(TechnicalIndicatorType).includes(indicator as any)) {
                      if (indicator === TechnicalIndicatorType.GEX) {
                          acc[TechnicalIndicatorType.GEX] = true;
                          acc[TechnicalIndicatorType.SUPPORT_HISTORY] = false;
                      } else if (indicator === TechnicalIndicatorType.SUPPORT_HISTORY) {
                          acc[TechnicalIndicatorType.SUPPORT_HISTORY] = true;
                          acc[TechnicalIndicatorType.GEX] = false;
                      } else if (indicator === TechnicalIndicatorType.TREND) {
                          acc[TechnicalIndicatorType.TREND] = true;
                          acc[TechnicalIndicatorType.BREAKOUT] = false;
                      } else if (indicator === TechnicalIndicatorType.BREAKOUT) {
                          acc[TechnicalIndicatorType.BREAKOUT] = true;
                          acc[TechnicalIndicatorType.TREND] = false;
                      } else {
                          acc[indicator] = true;
                      }
                  }
                  return acc;
              }, DEFAULT_TECHNICAL_INDICATOR_MAP)
            : { ...DEFAULT_TECHNICAL_INDICATOR_MAP, [TechnicalIndicatorType.TREND]: false };

    return {
        expirationDate,
        optionStrategy,
        rawLegs,
        axisOverlay,
        indicatorSwitch,
        interval,
        commission,
        roundTrip
    };
}

export function makeOptionUrlQueries(optionParams: OptionParams): OptionUrlQueries {
    const {
        selectedScreenerRow,
        expirationDate,
        optionStrategy,
        rawLegs,
        axisOverlay,
        indicatorSwitch,
        interval,
        commission
    } = optionParams;
    if (!selectedScreenerRow?.id || !expirationDate || !optionStrategy) return {};
    const ticker = selectedScreenerRow?.id;
    const strategyString = stringifyOptionStrategy(optionStrategy);
    const trades = rawLegs ? optionLegsToURLString(rawLegs) : undefined;
    const selectedIndicators = Object.keys(indicatorSwitch).filter((key) => !!indicatorSwitch[key]);
    const indicators = selectedIndicators.length ? selectedIndicators.join(',') : undefined;
    if (!trades) {
        return {
            ticker,
            expiration: expirationDate,
            strategy: strategyString,
            axisOverlay,
            // if no indicators are selected, set indicators to false to persist the state of indicators after refresh
            // otherwise, indicators will be undefined and the default indicators will be selected
            indicators: indicators ? indicators : 'false',
            interval,
            commission: commission.perContract?.toFixed(2),
            roundTrip: commission.roundTrip?.toString()
        };
    }
    return {
        ticker,
        expiration: expirationDate,
        strategy: strategyString,
        axisOverlay,
        trades,
        indicators: indicators ? indicators : 'false',
        interval,
        commission: commission.perContract?.toFixed(2),
        roundTrip: commission.roundTrip?.toString()
    };
}

// for non-option views
export function makeNonOptionUrlQueries(optionParams: OptionParams): OptionUrlQueries {
    const { selectedScreenerRow, indicatorSwitch, interval } = optionParams;
    if (!selectedScreenerRow?.id) return {};
    const ticker = selectedScreenerRow?.id;
    const selectedIndicators = Object.keys(indicatorSwitch).filter((key) => !!indicatorSwitch[key]);
    const indicators = selectedIndicators.length ? selectedIndicators.join(',') : undefined;
    return {
        ticker,
        // if no indicators are selected, set indicators to false to persist the state of indicators after refresh
        // otherwise, indicators will be undefined and the default indicators will be selected
        indicators: indicators ? indicators : 'false',
        interval
    };
}

export function _stringifyOptionLegsPageTitle(legsString: string) {
    const plusMinusFormatted = legsString
        .split('_')
        .map((trade) => {
            // convert 12.5PB to +12.5P and 12.5PS to -12.5P
            const buyOrSell = trade.slice(-1) === 'B' ? '+' : '-';
            const strike = trade.slice(0, -2);
            const callOrPut = trade.slice(-2, -1);
            return `${buyOrSell}${strike}${callOrPut}`;
        })
        .join(', ');
    return `(${plusMinusFormatted})`;
}

export function makeVisualizerPageTitle(
    { ticker, expiration, strategy, trades }: OptionUrlQueries,
    screenerRow?: ScreenerRecord
) {
    const finalExpiration = expiration ? expiration.toString().replaceAll('-', '/') : undefined;
    const finalTrades = trades ? _stringifyOptionLegsPageTitle(trades.toString()) : undefined;
    const percentChange = screenerRow?.[ScreenerCol.PERCENT_CHANGE];
    const percentChangeString = percentChange ? ` ${percentChange}% ${percentChange > 0 ? '▲' : '▼'}` : '';
    const title = ticker ? `${ticker}${percentChangeString}` : undefined;

    const metaDataTitle =
        ticker && expiration && strategy && trades && percentChangeString
            ? `${parseOptionStrategy(
                  Array.isArray(strategy) ? strategy[0] : strategy
              )} | ${ticker}${percentChangeString} ${finalExpiration} ${finalTrades}`
            : undefined;
    return { title, metaDataTitle };
}
