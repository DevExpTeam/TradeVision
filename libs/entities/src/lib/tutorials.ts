import { Column, Entity, ManyToMany, PrimaryGeneratedColumn } from 'typeorm';
import { CustomBaseEntity } from './base';
import { UserEntity } from './user';

@Entity({ name: 'tutorials' })
export class TutorialsEntity extends CustomBaseEntity {
    @PrimaryGeneratedColumn()
    id: string;

    @Column()
    title: string;

    @Column({ type: 'varchar' })
    description: string;

    @Column()
    category: string;

    @Column({ nullable: true })
    video_url?: string;

    @Column({ default: -1 })
    order: number;

    @Column({ default: -1 })
    category_order: number;

    @ManyToMany(() => UserEntity, (user) => user.favoriteTutorials)
    usersFavorited: UserEntity[];
}
