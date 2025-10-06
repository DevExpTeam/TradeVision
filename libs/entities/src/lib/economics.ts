import { Column, Entity, PrimaryColumn } from 'typeorm';
import { CustomBaseEntity } from './base';

@Entity({ name: 'economics' })
export class EconomicsEntity extends CustomBaseEntity {
    @PrimaryColumn()
    date: string;

    @PrimaryColumn()
    country: string;

    @PrimaryColumn()
    impact: string;

    @PrimaryColumn()
    event: string;

	@Column()
	datetime: string;

    @Column({ nullable: true })
    actual: string;

    @Column({ nullable: true })
    estimate: string;

    @Column({ nullable: true })
    prev: string;

    @Column({ nullable: true })
    unit: string;
}
