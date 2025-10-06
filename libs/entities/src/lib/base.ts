import moment from 'moment';
import { BeforeInsert, BeforeUpdate, Column } from 'typeorm';

export class CustomBaseEntity {
    @Column({ nullable: true })
    createdAt?: number;

    @Column({
        nullable: true,
        default: 0
    })
    updatedAt?: number;

    @BeforeUpdate()
    updateUpdatedAt() {
        this.updatedAt = moment().utc().unix();
    }

    @BeforeInsert()
    updateCreatedAt() {
        this.createdAt = moment().utc().unix();
    }
}
