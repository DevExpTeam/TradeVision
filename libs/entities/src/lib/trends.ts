import { OldTrendsAlertType, SecurityType } from '@optionswatch/common';
import { Column, Entity, Index, PrimaryColumn } from 'typeorm';
import { CustomBaseEntity } from './base';

@Entity('sata_score')
@Index(['date', 'symbol'])
export class SataScoreEntity extends CustomBaseEntity {
    @PrimaryColumn()
    date: string;

    @PrimaryColumn()
    symbol: string;

    @Column({ type: 'smallint' })
    band_1: number;
    @Column({ type: 'smallint' })
    band_2: number;
    @Column({ type: 'smallint' })
    band_3: number;
    @Column({ type: 'smallint' })
    band_4: number;
    @Column({ type: 'smallint' })
    band_5: number;
    @Column({ type: 'smallint' })
    band_6: number;
    @Column({ type: 'smallint' })
    band_7: number;
    @Column({ type: 'smallint' })
    band_8: number;
    @Column({ type: 'smallint' })
    band_9: number;
    @Column({ type: 'smallint' })
    band_10: number;

    @Column({ type: 'smallint' })
    total_score: number;
}

@Entity('trends_alert')
@Index(['date', 'security_type'])
@Index(['date', 'symbol'])
@Index(['date', 'alert_type', 'score_diff'])
export class TrendsAlertEntity extends CustomBaseEntity {
    @PrimaryColumn()
    date: string;

    @PrimaryColumn()
    symbol: string;

    @Column()
    name: string;

    @Column({ type: 'enum', enum: SecurityType, default: SecurityType.STOCK })
    security_type: SecurityType;

    @Column({ type: 'enum', enum: OldTrendsAlertType, default: OldTrendsAlertType.FLAT })
    alert_type: OldTrendsAlertType;

    @Column('double precision')
    market_cap: number;

    @Column('integer', { default: -1 })
    score: number;

    @Column('integer')
    score_diff: number;
}
