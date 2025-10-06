import { Column, Entity, PrimaryColumn, OneToMany, Index } from 'typeorm';
import { type DrawingsEntity } from '../index';
import { type JoinWatchlistToScreenerEntity } from './join-watchlist-to-screener';
import { CustomBaseEntity } from './base';

@Entity('screener')
export class ScreenerEntity extends CustomBaseEntity {
    @PrimaryColumn()
    symbol: string;

    @Column({ nullable: true })
    name?: string;

    @Index()
    @Column({ nullable: true })
    security_type?: string;

    @Index()
    @Column('double precision', { nullable: true })
    stock_price_current?: number;

    @Index()
    @Column('double precision', { nullable: true })
    standard_deviation?: number;

    @Index()
    @Column('double precision', { nullable: true })
    options_volume?: number;

    @Column('double precision', { nullable: true })
    put_call_options_ratio?: number;

    @Index()
    @Column('double precision', { nullable: true })
    open_interest?: number;

    @Index()
    @Column('double precision', { nullable: true })
    iv_percentile_1_yr?: number;

    @Column('double precision', { nullable: true })
    iv?: number;

    @Column('double precision', { nullable: true })
    ex_dividend_date_epoch?: number;

    @Column('double precision', { nullable: true })
    last_earnings_date_epoch?: number;

    @Index()
    @Column('double precision', { nullable: true })
    next_earnings_date_epoch?: number;

    @Index()
    @Column('double precision', { nullable: true })
    beta_1_yr?: number;

    @Column('double precision', { nullable: true })
    weighted_alpha?: number;

    @Index()
    @Column('double precision', { nullable: true })
    percent_change?: number;

    @Index()
    @Column('double precision', { nullable: true })
    market_cap?: number;

    @Column('double precision', { nullable: true })
    historic_30d_volatility?: number;

    @Column('double precision', { nullable: true })
    last_updated_date_epoch?: number;

    @Index()
    @Column('boolean', { nullable: true })
    has_options?: boolean;

    @Column('double precision', { nullable: true })
    trendai_last_updated?: number;

    @Index()
    @Column({ nullable: true })
    trendai_last_prediction?: number;

    @Index()
    @Column({ nullable: true })
    trendai_last_prediction_date?: string;

    @Index()
    @Column('boolean', { nullable: true })
    trendai_perf_filter?: boolean;

    @Index()
    @Column('double precision', { nullable: true })
    trendai_returns?: number;

    @Index()
    @Column('double precision', { nullable: true })
    trendai_buy_and_hold_returns?: number;

    @Column('double precision', { nullable: true })
    support_last_updated?: number;

    @Index()
    @Column('real', { nullable: true })
    support?: number;

    @Index()
    @Column('real', { nullable: true })
    resistance?: number;

    @Index()
    @Column('integer', { nullable: true })
    iv_rank?: number;

    @Index()
    @Column({ nullable: true })
    sector?: string;
    
    @OneToMany('JoinWatchlistToScreenerEntity', 'screener')
    watchlistToScreeners: Array<JoinWatchlistToScreenerEntity>;

    @OneToMany('DrawingsEntity', 'screener')
    drawings: Array<DrawingsEntity>;

	@Index()
	@Column('boolean', { nullable: true })
	is_popular?: boolean;
}
