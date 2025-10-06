import { Entity, Column, PrimaryColumn } from 'typeorm';
import { CustomBaseEntity } from './base';

@Entity('dividends')
export class DividendsEntity extends CustomBaseEntity {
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
    dividend: string;

    @Column({ nullable: true })
    dividend_prior: string | null;

    @Column()
    dividend_type: string;

    @Column({ nullable: true })
    dividend_yield: string | null;

    @Column()
    end_regular_dividend: boolean;

    @Column()
    ex_dividend_date: string;

    @Column()
    exchange: string;

    @Column()
    frequency: number;

    @Column()
    importance: number;

    @Column({ nullable: true })
    isin: string | null;

    @Column()
    name: string;

    @Column({ nullable: true })
    notes: string | null;

    @Column()
    payable_date: string;

    @Column()
    record_date: string;

    @Column()
    updated: number;
}
