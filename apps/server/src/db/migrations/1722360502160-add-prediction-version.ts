import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPredictionVersion1722360502160 implements MigrationInterface {
    name = 'AddPredictionVersion1722360502160'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "trends_ai_predictions_v2_1" ADD "version" character varying`);
        await queryRunner.query(`CREATE INDEX "IDX_6b0606afa56fbae5cdc1e4ebdf" ON "trends_ai_predictions_v2_1" ("version") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_6b0606afa56fbae5cdc1e4ebdf"`);
        await queryRunner.query(`ALTER TABLE "trends_ai_predictions_v2_1" DROP COLUMN "version"`);
    }

}
