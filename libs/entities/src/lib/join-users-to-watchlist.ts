import { WatchlistPermission } from '@optionswatch/common';
import { Column, Entity, ManyToOne, PrimaryColumn } from 'typeorm';
import { type UserEntity, type WatchlistEntity } from '../index';
import { CustomBaseEntity } from './base';

@Entity({ name: 'join_users_to_watchlist' })
export class JoinUsersToWatchlistEntity extends CustomBaseEntity {
    @PrimaryColumn()
    user_id: string;

    @PrimaryColumn()
    watchlist_id: string;

    @Column({ type: 'enum', enum: WatchlistPermission })
    permission: WatchlistPermission;

    @ManyToOne('UserEntity', 'userToWatchlist')
    user: UserEntity;

    @ManyToOne('WatchlistEntity', 'userToWatchlist')
    watchlist: WatchlistEntity;
}
