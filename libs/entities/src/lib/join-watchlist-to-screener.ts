import { Column, Entity, ManyToOne, PrimaryColumn, JoinColumn } from 'typeorm';
import { type ScreenerEntity, type WatchlistEntity } from '../index';
import { CustomBaseEntity } from './base';

@Entity({ name: 'join_watchlist_to_screener' })
export class JoinWatchlistToScreenerEntity extends CustomBaseEntity {
    @PrimaryColumn()
    watchlist_id: string;

    @PrimaryColumn()
    screener_id: string;

    @Column()
    name: string;

    @Column()
    order: number;

    @Column({ type: 'varchar', nullable: true })
    notes: string;

    @ManyToOne('WatchlistEntity', 'watchlistToScreeners')
    @JoinColumn({ name: 'watchlist_id', referencedColumnName: 'id' })
    watchlist: WatchlistEntity;

    @ManyToOne('ScreenerEntity', 'watchlistToScreeners')
    @JoinColumn({ name: 'screener_id', referencedColumnName: 'symbol' })
    screener: ScreenerEntity;
}
