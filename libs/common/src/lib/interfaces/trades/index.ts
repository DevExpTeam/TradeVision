import { Dispatch, ReactNode, SetStateAction } from 'react';

export interface Trade {
    ts: number;
    // id?: string; // not used when parsing, but used when posting to db from front-end
    symbol: string;
    executions: Execution[];
    isOpen: boolean;
    broker: Broker;
    assetType: AssetType;
}

export interface TradeWithStats extends Trade {
    id: string;
    volume: number;
}

export enum Broker {
    INTERACTIVE_BROKERS,
    SCHWAB,
    THINKORSWIM,
    FIDELITY,
    ROBINHOOD,
    ETRADE,
    TASTYTRADE,
    WEBULL,
    TRADING212,
    MANUAL_ENTRY
}

export enum AssetType {
    STOCK,
    OPTION
}

export interface Execution {
    ts: number;
    symbol: string;
    quantity: number;
    price: number;
    optionSymbol?: string;
    commission: number;
    id?: string;
    customStrategyId?: string; // this will be an id
    settlementId?: string; // assignment/exercise linking

    // strategy?: string; // only used in the trade detail page
    // side?: string; // only used in the trade detail page
    // broker?: Broker; // only used in the trade detail table
    // contractPrice?: number; // only used in the trade detail table
}

export interface ExecutionWithBackup extends Execution {
    originalQuantity: number;
    originalStrike: number | null;
}

export enum ManualExecutionCol {
    TS = 'ts',
    SYMBOL = 'symbol',
    QUANTITY = 'quantity',
    PRICE = 'price',
    OPTION_SYMBOL = 'optionSymbol',
    COMMISSION = 'commission',
    ID = 'id',
    ACTION = 'action'
}

export interface ManualExecution extends Omit<Execution, 'ts'> {
    action: 'buy' | 'sell';
    date: string;
    id: string;
}

export interface TradeDataInfo {
    avgTradeProfit: number;
    numWinners: number;
    numLosers: number;
    winPct: number;
    losePct: number;
    largestWinner: number;
    largestLoser: number;
}

export interface BaseOption {
    label: string;
    value: Broker;
    disabled?: boolean;
}
export interface BrokerOption extends BaseOption {
    accept: string;
    instructions: ReactNode;
    logoPath: string;
    smallLogoPath: string;
    youtubeVideoId?: string;
    noOptions?: boolean;
}

export type ManualOption = BaseOption & {
    renderComponent: (props) => ReactNode;
    labelAdornment?: ReactNode | string;
    description?: string;
};

export const BROKER_OPTION_REQUIRED_KEYS = ['accept', 'instructions', 'logoPath', 'smallLogoPath'];
export const TABLE_REQUIRED_FIELDS = ['date', 'action', 'quantity', 'symbol', 'price'];
export const TABLE_FIELDS = ['date', 'action', 'quantity', 'symbol', 'optionSymbol', 'price', 'commission'];

type ExecutionErrors = {
    [key: string]: { [key in (typeof TABLE_FIELDS)[number]]: string };
};
export type TableMeta = {
    onCellChange: (id: string, cellName: string, value: string) => void;
    onRowRemove: (executionId: string) => void;
    setExecutionErrors: Dispatch<SetStateAction<ExecutionErrors>>;
    errors: ExecutionErrors;
};

export type ColumnMeta = {
    transformValue?: (value: string) => any;
    type?: 'number' | 'text';
    startAdornment?: ReactNode | string;
    renderEndAdornment?: (value: string, onChange: (value: string) => void) => ReactNode;
};
