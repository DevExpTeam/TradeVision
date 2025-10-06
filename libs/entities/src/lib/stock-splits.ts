import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { CustomBaseEntity } from './base';

@Entity({ name: 'stock_splits' })
export class StockSplitEntity extends CustomBaseEntity {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column('integer', { nullable: false })
    ts: number;

    @Column('varchar', { nullable: false })
    symbol: string;

    @Column('real', { nullable: false })
    ratio: number;
}
