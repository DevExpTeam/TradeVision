import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { CustomBaseEntity } from './base';

@Entity({ name: 'event' })
@Index(['date', 'event', 'impact'])
export class EventEntity extends CustomBaseEntity {
    @PrimaryGeneratedColumn()
    id: string;

    @Column({ nullable: true })
    actual: string;

    @Column()
    country: string;

    @Column({ nullable: true })
    estimate: string;

    @Column()
    event: string;

    @Column()
    impact: string;

    @Column({ nullable: true })
    prev: string;

    @Column()
    date: string;

    @Column({ nullable: true })
    unit: string;
}
