import { CustomBaseEntity } from './base';
import { Column, Entity, PrimaryGeneratedColumn, Index } from 'typeorm';

@Entity('unusual_trade')
@Index([
    'date',
    'contract',
    'ticker',
    'is_put',
    'is_buy',
    'less_than_million',
    'sentiment',
    'strike',
    'last_price',
    'expiration',
    'otm',
    'pop'
])
export class UnusualTradeEntity extends CustomBaseEntity {
    @PrimaryGeneratedColumn()
    id: string;

    @Column('bigint', { nullable: false })
    ts: number;

    @Column('varchar', { length: 10, nullable: false })
    date: string;

    @Column('varchar', { length: 10, nullable: false })
    ticker: string;

    @Column('varchar', { length: 21, nullable: false })
    contract: string;

    @Column('varchar', { length: 10, nullable: false })
    expiration: string;

    @Column('real', { nullable: false })
    strike: number;

    @Column('real', { nullable: false })
    last_price: number;

    @Column('smallint', { nullable: false })
    sentiment: number;

    @Column('real', { nullable: false })
    otm: number;

    @Column('real', { nullable: false })
    pop: number;

    @Column('real', { nullable: false })
    premium: number;

    @Column('boolean', { nullable: false })
    less_than_million: boolean;

    @Column('smallint', { nullable: false })
    size: number;

    @Column('smallint', { nullable: false })
    relative_size: number;

    @Column('boolean', { nullable: false })
    is_put: boolean;

    @Column('boolean', { nullable: false })
    is_buy: boolean;

    @Column('integer', { nullable: true })
    oi: number;

    @Column('integer', { nullable: true })
    volume: number;

    @Column('real', { nullable: true })
    avg_price: number;

    @Column('real', { nullable: true })
    bid_at_exec: number;

    @Column('real', { nullable: true })
    ask_at_exec: number;

}
