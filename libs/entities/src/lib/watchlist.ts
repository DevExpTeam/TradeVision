import { watchlistDefaultSortJSON, WatchlistItemType, type WatchlistSort } from '@optionswatch/common';
import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { type JoinUsersToWatchlistEntity, type UserEntity, type JoinWatchlistToScreenerEntity } from '../index';
import { CustomBaseEntity } from './base';
@Entity({ name: 'watchlist' })
export class WatchlistEntity extends CustomBaseEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    name: string;

    @Column({ nullable: true })
    color: string;

    @Column({ type: 'varchar', nullable: true })
    description: string;

    @Column({ default: false })
    is_public: boolean;

    @Column({ default: true })
    signup_required: boolean;

    @Column({ default: false })
    subscription_required: boolean;

    @Column({ type: 'enum', enum: WatchlistItemType })
    watchlist_item_type: WatchlistItemType;

    @Column({ default: -1 })
    order: number;

    @Column({ type: 'simple-json', default: watchlistDefaultSortJSON })
    sort: WatchlistSort;

    @ManyToOne('UserEntity', 'watchlistsOwned')
    owner: UserEntity;

    @OneToMany('JoinUsersToWatchlistEntity', 'watchlist')
    userToWatchlist: Array<JoinUsersToWatchlistEntity>;

    @OneToMany('JoinWatchlistToScreenerEntity', 'watchlist')
    watchlistToScreeners: Array<JoinWatchlistToScreenerEntity>;
}
