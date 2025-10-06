import { MigrationInterface, QueryRunner } from 'typeorm';

export class customerIdSubscription1678929094286 implements MigrationInterface {
    name = 'customerIdSubscription1678929094286';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "subscriptions" ADD "customer_id" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "subscriptions" DROP COLUMN "customer_id"`);
    }
}
