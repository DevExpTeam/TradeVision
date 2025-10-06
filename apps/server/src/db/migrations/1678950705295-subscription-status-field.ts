import { MigrationInterface, QueryRunner } from 'typeorm';

export class subscriptionStatusField1678950705295 implements MigrationInterface {
    name = 'subscriptionStatusField1678950705295';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "subscriptions" ADD "status" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "subscriptions" DROP COLUMN "status"`);
    }
}
