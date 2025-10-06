import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { CustomBaseEntity } from './base';
import { ExecutionEntity } from './execution';
import { ScreenerEntity } from './screener';
import { UserEntity } from './user';

@Entity({ name: 'trade' })
export class TradeEntity extends CustomBaseEntity {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column('integer', { nullable: false })
    ts: number;

    @Column('boolean', { nullable: false })
    isOpen: boolean;

    @Column('varchar', { nullable: true })
    symbol: ScreenerEntity['symbol'];

    @Column('integer', { nullable: false })
    broker: number;

    @Column('integer', { nullable: false })
    assetType: number;

    @OneToMany('ExecutionEntity', 'parentTrade')
    executions: Array<ExecutionEntity>;

    @ManyToOne(() => UserEntity, (user) => user.tradesOwned)
    owner: UserEntity;

    @Column('uuid')
    ownerId: string;
}
