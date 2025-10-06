import { MigrationInterface, QueryRunner } from 'typeorm';

export class failedPayment1687824771289 implements MigrationInterface {
    name = 'failedPayment1687824771289';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "subscriptions" ADD "attempt_count" integer NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "subscriptions" ADD "next_scheduled_attempt" integer`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "subscriptions" DROP COLUMN "next_scheduled_attempt"`);
        await queryRunner.query(`ALTER TABLE "subscriptions" DROP COLUMN "attempt_count"`);
    }
}
