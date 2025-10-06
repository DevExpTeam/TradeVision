import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { CustomBaseEntity } from './base';
import { CustomTradeStrategyEntity } from './custom-trade-strategy';
import { ScreenerEntity } from './screener';
import { TradeEntity } from './trades';

@Entity({ name: 'execution' })
export class ExecutionEntity extends CustomBaseEntity {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column('integer', { nullable: false })
    ts: number;

    @Column('varchar', { nullable: true })
    symbol: ScreenerEntity['symbol'];

    @Column('real', { nullable: false })
    quantity: number;

    @Column('double precision', { nullable: false })
    price: number;

    @Column('real', { nullable: false })
    commission: number;

    @Column('varchar', { nullable: true })
    optionSymbol: string;

    @ManyToOne(() => TradeEntity, (trade) => trade.executions, { onDelete: 'CASCADE' })
    parentTrade: TradeEntity;

    // these store backup values before any splits are applied
    @Column('real', { nullable: true })
    originalQuantity: number;

    @Column('real', { nullable: true })
    originalStrike: number;

    @ManyToOne(() => CustomTradeStrategyEntity, (strategy) => strategy.executions)
    customStrategy: CustomTradeStrategyEntity;

    // execution id; used to link two executions together (for assignments/exercising)
    // this links an execution to a *TRADE*
    @Column('uuid', { nullable: true })
    settlementId: string;
}
