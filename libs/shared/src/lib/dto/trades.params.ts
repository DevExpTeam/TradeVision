import { PaginatedQuery } from './dto';

export class TradesQuery extends PaginatedQuery {
    readonly from?: number;
    readonly asset?: 'options' | 'stocks' | 'all';
    readonly isOpen?: boolean;
}
