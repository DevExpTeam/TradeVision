import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { CustomBaseEntity } from './base';

@Entity({ name: 'subscribe' })
export class SubscribeEntity extends CustomBaseEntity {
    @PrimaryGeneratedColumn()
    id!: string;

    @Column({ type: 'varchar', nullable: true, unique: true })
    email!: string | null;
}
