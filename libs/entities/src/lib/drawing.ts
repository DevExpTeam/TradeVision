import { DrawingJSON } from '@optionswatch/common';
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { CustomBaseEntity } from './base';
import { type ScreenerEntity } from './screener';
import { type UserEntity } from './user';

@Entity({ name: 'drawings' })
@Unique(['ownerId', 'screenerSymbol'])
export class DrawingsEntity extends CustomBaseEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'simple-json' })
    drawings: DrawingJSON[];

    @ManyToOne('UserEntity', 'drawingsOwned')
    owner: UserEntity;

    @Column('uuid')
    ownerId: string;

    @ManyToOne('ScreenerEntity', 'drawings')
    screener: ScreenerEntity;

    @Column('string')
    screenerSymbol: string;
}
