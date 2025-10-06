import { Broker, Execution } from '../../interfaces';

export enum TradeColEnum {
    EXECUTIONS = 'executions',
    TS = 'ts',
    PNL = 'pnl',
    ID = 'id',
    SYMBOL = 'symbol',
    OPEN = 'isOpen',
    COMMISSION = 'commission',
    BROKER = 'broker',
    OPTIONSYMBOL = 'optionSymbol'
}

export const TradeCol = { ...TradeColEnum };
export type TradeCol = (typeof TradeCol)[keyof typeof TradeCol];

export type TradeRecord = {
    [TradeCol.ID]: string;
    [TradeCol.SYMBOL]: string;
    [TradeCol.EXECUTIONS]: Execution[];
    [TradeCol.TS]: number;
    [TradeCol.PNL]: number;
    [TradeCol.OPEN]: boolean;
    [TradeCol.BROKER]: Broker;
    [TradeCol.OPTIONSYMBOL]?: string;
};
