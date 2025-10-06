import { Column, Entity, Index, PrimaryColumn } from 'typeorm';
import { CustomBaseEntity } from './base';

@Entity('support_resistance')
@Index(['date', 'symbol'])
export class SupportResistanceHistoryEntity extends CustomBaseEntity {
    @PrimaryColumn()
    date: string;

    @PrimaryColumn()
    symbol: string;

    @Column('real', { nullable: true })
    cws: number;

    @Column('real', { nullable: true })
    pws: number;

    @Column('double precision', { nullable: false })
    last_updated_date_epoch?: number;
}
