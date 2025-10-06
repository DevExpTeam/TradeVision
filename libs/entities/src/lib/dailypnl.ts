import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { CustomBaseEntity } from './base';
import { UserEntity } from './user';

@Entity({ name: 'dailypnl' })
export class DailyPNLEntity extends CustomBaseEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column('integer', { nullable: false })
    ts: number;

    @Column('real', { nullable: false })
    pnl: number;

    @Column('boolean', { nullable: false })
    isOption: boolean;

    @Column('real', { nullable: false })
    costBasis: number;

    @ManyToOne(() => UserEntity, (user) => user.dailyPNL)
    owner: UserEntity;

    @Column()
    ownerId: string;
}
