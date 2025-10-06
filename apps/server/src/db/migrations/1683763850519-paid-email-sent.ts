import { MigrationInterface, QueryRunner } from 'typeorm';

export class paidEmailSent1683763850519 implements MigrationInterface {
    name = 'paidEmailSent1683763850519';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "paid_email_sent" boolean NOT NULL DEFAULT false`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "paid_email_sent"`);
    }
}
