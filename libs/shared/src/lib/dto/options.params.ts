import { OptionStrategy } from '@optionswatch/common';
import { PaginatedQuery } from '../dto';
import { parseOptionStrategy } from '@optionswatch/utils';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class InitOptionLegsQuery {
    @IsNotEmpty()
    ticker: string;

    @IsNotEmpty()
    expirationDate: string;

    @IsNotEmpty()
    @IsString()
    @Transform(({ value }) => parseOptionStrategy(value))
    optionStrategy: OptionStrategy;

    @IsOptional()
    tradeQuery?: string;
}

export class OptionsChainQuery {
    @IsNotEmpty()
    readonly ticker: string;

    @IsNotEmpty()
    readonly expirationDate: string;
}

export class SingleOptionsQuery {
    ticker: string;
    expirationDate: string;
    callOrPut: 'put' | 'call';
    strike: number;
}

export class OptionsStrikeQuery {
    @IsNotEmpty()
    readonly ticker: string;
}

export class UnusualTradeQuery extends PaginatedQuery {
    readonly exclude_earnings?: boolean;
    readonly last_trading_date?: string;
    readonly exclude_etf?: boolean;
}
