import { IsIn, IsNotEmpty } from 'class-validator';
import { WatchlistItemType, WatchlistSort } from '@optionswatch/common';

export class CreateWatchlistDto {
    @IsNotEmpty()
    readonly name: string;

    @IsNotEmpty()
    @IsIn([WatchlistItemType.OPTIONS, WatchlistItemType.STOCK])
    readonly type: WatchlistItemType;

    readonly isPublic?: boolean;

    readonly signupRequired?: boolean;

    readonly subscriptionRequired?: boolean;

    readonly description?: string;

    readonly color: string;

    readonly sort: WatchlistSort;
}

export class UpdateWatchlistDto {
    @IsNotEmpty()
    readonly id: string;

    readonly order?: number;

    readonly name?: string;

    readonly isPublic?: boolean;

    readonly signupRequired?: boolean;

    readonly subscriptionRequired?: boolean;

    readonly description?: string;

    readonly color?: string;

    readonly sort: WatchlistSort;
}

export class UpdateWatchlistArrayDto {
    @IsNotEmpty()
    readonly watchlists: Array<UpdateWatchlistDto>;
}

export class AddWatchlistStockItemDto {
    @IsNotEmpty()
    readonly stockSymbolArray: Array<string>;
}

export class UpdateWatchlistItemsDto {
    @IsNotEmpty()
    readonly items: Array<{
        itemId: string;
        order: number;
    }>;
}
