import { MigrationInterface, QueryRunner } from 'typeorm';

export class stripeSubscriptions1678338542231 implements MigrationInterface {
    name = 'stripeSubscriptions1678338542231';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE TABLE IF NOT EXISTS "subscriptions" ("id" character varying NOT NULL, "product_id" character varying NOT NULL, "price_id" character varying NOT NULL, "product_name" character varying NOT NULL, "userId" uuid NOT NULL, "expires_at" integer, "last_paid" integer, "last_payment_failed" boolean, CONSTRAINT "PK_a87248d73155605cf782be9ee5e" PRIMARY KEY ("id"))`
        );
        await queryRunner.query(
            `ALTER TABLE "subscriptions" ADD CONSTRAINT "FK_fbdba4e2ac694cf8c9cecf4dc84" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "subscriptions" DROP CONSTRAINT "FK_fbdba4e2ac694cf8c9cecf4dc84"`);
        await queryRunner.query(`DROP TABLE "subscriptions"`);
    }
}
