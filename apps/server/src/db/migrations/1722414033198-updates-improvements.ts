import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdatesImprovements1722414033198 implements MigrationInterface {
    name = 'UpdatesImprovements1722414033198'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "updates" ADD "schedule_ts" integer`);
        await queryRunner.query(`ALTER TABLE "updates" ADD "trigger_tooltip" boolean DEFAULT false`);
        await queryRunner.query(`ALTER TABLE "updates" ALTER COLUMN "expiration_epoch" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "updates" ALTER COLUMN "expiration_epoch" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "updates" DROP COLUMN "trigger_tooltip"`);
        await queryRunner.query(`ALTER TABLE "updates" DROP COLUMN "schedule_ts"`);
    }

}
