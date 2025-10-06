import { MigrationInterface, QueryRunner } from "typeorm";

export class IapSubscriptions1742948619348 implements MigrationInterface {
    name = 'IapSubscriptions1742948619348'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "iap_payments" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "id" SERIAL NOT NULL, "expires_at" integer, "mobile_transaction_id" character varying DEFAULT '', "mobile_subscription_id" character varying DEFAULT '', "mobile_price_id" character varying DEFAULT '', "offer_discount_type" character varying DEFAULT '', CONSTRAINT "PK_5152a5b70b42e1a74c6bf5affdf" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "iap_payments"`);
    }

}
