import { MigrationInterface, QueryRunner } from "typeorm";

export class MobileSubscriptionFields1737318857157 implements MigrationInterface {
    name = 'MobileSubscriptionFields1737318857157'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "subscriptions" ADD "mobile_transaction_id" character varying DEFAULT ''`);
        await queryRunner.query(`ALTER TABLE "subscriptions" ADD "mobile_subscription_id" character varying DEFAULT ''`);
        await queryRunner.query(`ALTER TABLE "subscriptions" ADD "mobile_transaction_receipt" character varying DEFAULT ''`);
        await queryRunner.query(`CREATE TYPE "public"."subscriptions_platform_transaction_enum" AS ENUM('web', 'ios', 'android')`);
        await queryRunner.query(`ALTER TABLE "subscriptions" ADD "platform_transaction" "public"."subscriptions_platform_transaction_enum" NOT NULL DEFAULT 'web'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "subscriptions" DROP COLUMN "platform_transaction"`);
        await queryRunner.query(`DROP TYPE "public"."subscriptions_platform_transaction_enum"`);
        await queryRunner.query(`ALTER TABLE "subscriptions" DROP COLUMN "mobile_transaction_receipt"`);
        await queryRunner.query(`ALTER TABLE "subscriptions" DROP COLUMN "mobile_subscription_id"`);
        await queryRunner.query(`ALTER TABLE "subscriptions" DROP COLUMN "mobile_transaction_id"`);
    }

}
