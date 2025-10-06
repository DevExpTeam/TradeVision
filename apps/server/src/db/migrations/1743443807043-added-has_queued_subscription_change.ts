import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedHasQueuedSubscriptionChange1743443807043 implements MigrationInterface {
    name = 'AddedHasQueuedSubscriptionChange1743443807043'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "subscriptions" ADD "has_queued_subscription_change" boolean DEFAULT false`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "subscriptions" DROP COLUMN "has_queued_subscription_change"`);
    }

}
