import { Entity, Column, PrimaryColumn } from 'typeorm';
import { CustomBaseEntity } from './base';

@Entity('earnings')
export class EarningsEntity extends CustomBaseEntity {
    @PrimaryColumn()
    ticker: string;

    @PrimaryColumn()
    date: string;

    @Column()
    id: string;

    @Column()
    currency: string;

    @Column({ nullable: true })
    cusip: string | null;

    @Column()
    date_confirmed: number;

    @Column()
    eps: string;

    @Column({ nullable: true })
    eps_est: string | null;

    @Column({ nullable: true })
    eps_prior: string | null;

    @Column({ nullable: true })
    eps_surprise: string | null;

    @Column({ nullable: true })
    eps_surprise_percent: string | null;

    @Column()
    eps_type: string;

    @Column()
    exchange: string;

    @Column()
    importance: number;

    @Column({ nullable: true })
    isin: string | null;

    @Column()
    name: string;

    @Column({ nullable: true })
    notes: string | null;

    @Column()
    period: string;

    @Column()
    period_year: number;

    @Column()
    revenue: string;

    @Column({ nullable: true })
    revenue_est: string | null;

    @Column({ nullable: true })
    revenue_prior: string | null;

    @Column({ nullable: true })
    revenue_surprise: string | null;

    @Column({ nullable: true })
    revenue_surprise_percent: string | null;

    @Column()
    revenue_type: string;

    @Column()
    time: string;

    @Column()
    updated: number;
}
