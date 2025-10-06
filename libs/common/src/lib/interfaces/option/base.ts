import { OptionStrategy, ScreenerRecord } from '../../constants';
import { AxisOverlayType } from '../../constants/chart/option';
import { TechnicalIndicatorMap } from '../chart';

export interface OptionTrade {
    ticker: string;
    expirDate: string;
    trades: string;
    strategy: OptionStrategy;
}

export interface Base64OptionTrade {
    data: string;
}

export type GexKeyPoints = {
    putWall?: number;
    flipPoint?: number;
    callWall?: number;
    absGamma?: number;
    updatedAt: number;
};

export type SupportResistanceItem = {
    date: string;
    symbol: string;
    putWall: number;
    callWall: number;
    lastUpdated: number;
};

export interface OptionLegDetails {
    ticker: string;
    expirDate: string;
    contractType: 'P' | 'C';
    strike: number;
    volume?: number;
    last?: number;
    openInterest?: number;
    bidPrice?: number;
    askPrice?: number;
    delta?: number;
    gamma?: number;
    theta?: number;
    vega?: number;
    rho?: number;
    phi?: number;
    iv?: number;
    estIv?: number;
    underlyingPrice?: number;
}

export interface OptionLegDetailsMap {
    [key: string]: OptionLegDetails;
}

export interface OptionLegQuantity {
    strike: number;
    contracts: number;
    details?: OptionLegDetails;
}

export interface OptionLegTrait {
    callOrPut: 'call' | 'put';
    buyOrSell: 'buy' | 'sell';
    contractIncrement: number;
}

export interface OptionLeg {
    trait?: OptionLegTrait;
    quantity?: OptionLegQuantity;
}
export interface CommissionValue {
    perContract?: number;
    roundTrip?: boolean;
}

export interface OptionUrlQueries {
    ticker?: string;
    expiration?: string;
    strategy?: string;
    trades?: string;
    axisOverlay?: string;
    indicators?: string;
    interval?: string;
    commission?: string;
    roundTrip?: string;
}

export interface OptionParams {
    selectedScreenerRow?: ScreenerRecord;
    expirationDate?: string;
    optionStrategy?: OptionStrategy;
    rawLegs?: RawLeg[];
    axisOverlay: AxisOverlayType;
    indicatorSwitch: TechnicalIndicatorMap;
    interval: string;
    commission: CommissionValue;
}

export interface OptionsChainDataResponse {
    calls: OptionLegDetailsMap;
    puts: OptionLegDetailsMap;
}

export interface OptionsStrikesResponse {
    strikes: Array<number>;
}

export interface OptionsExpirationDateResponse {
    expirationDates: Array<string>;
}

/**
 *   Used for defining strategies
 */
export interface LegBase {
    clp: 'C' | 'P';
    action: 'B' | 'S';
    initialQuantity: number;
}

export interface RawLeg extends LegBase {
    strike: number;
    quantity: number;
}
