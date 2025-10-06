import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { CustomBaseEntity } from './base';

@Entity({ name: 'updates' })
export class UpdatesEntity extends CustomBaseEntity {
    @PrimaryGeneratedColumn()
    id: string;

    @Column()
    title: string;

    @Column()
    subtitle: string;

    @Column({ nullable: true })
    image_url?: string;

    @Column({ nullable: true })
    button_1_text?: string;

    @Column({ nullable: true })
    button_1_link?: string;

    @Column({ nullable: true })
    button_2_text?: string;

    @Column({ nullable: true })
    expiration_epoch?: number;

    @Column({ default: 0 })
    is_it_helpful: number;

    @Column({ default: 0 })
    is_not_helpful: number;

    @Column({ nullable: true })
    schedule_ts?: number;

    @Column({ default: false, nullable: true })
    trigger_tooltip: boolean;
}
