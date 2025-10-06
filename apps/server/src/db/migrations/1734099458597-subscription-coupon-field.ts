import { MigrationInterface, QueryRunner } from "typeorm";

export class SubscriptionCouponField1734099458597 implements MigrationInterface {
    name = 'SubscriptionCouponField1734099458597'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "subscriptions" ADD "promo" character varying DEFAULT ''`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "subscriptions" DROP COLUMN "promo"`);
    }

}
