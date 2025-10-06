import { MigrationInterface, QueryRunner } from 'typeorm';

export class subscriptionFreeTrialField1678935621615 implements MigrationInterface {
    name = 'subscriptionFreeTrialField1678935621615';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "subscriptions" ADD "is_free_trial" boolean`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "subscriptions" DROP COLUMN "is_free_trial"`);
    }
}
