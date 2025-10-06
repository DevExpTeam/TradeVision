import { MigrationInterface, QueryRunner } from "typeorm";

export class FeatureBaseHash1739223208757 implements MigrationInterface {
    name = 'FeatureBaseHash1739223208757'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" RENAME COLUMN "chat_id" TO "featurebase_hash"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" RENAME COLUMN "featurebase_hash" TO "chat_id"`);
    }

}
