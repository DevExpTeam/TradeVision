import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { CustomBaseEntity } from './base';

@Entity({ name: 'iap_payments' })
export class IapPaymentsEntity extends CustomBaseEntity {
    @PrimaryGeneratedColumn()
    id!: string;

    @Column({ nullable: true })
    expires_at!: number | null;

    @Column({ nullable: true, default: '' })
    mobile_transaction_id: string;

    @Column({ nullable: true, default: '' })
    mobile_subscription_id!: string;

    @Column({ nullable: true, default: '' })
    mobile_price_id!: string;

    @Column({ nullable: true, default: '' })
    offer_discount_type!: string;
}
