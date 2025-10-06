import { MigrationInterface, QueryRunner } from "typeorm";

export class TrendsPredictionsV211721674421330 implements MigrationInterface {
    name = 'TrendsPredictionsV211721674421330'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "trends_ai_predictions_v2_1" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "symbol" character varying NOT NULL, "last_prediction" integer NOT NULL, "last_prediction_date" character varying NOT NULL, "last_prediction_ts" integer NOT NULL, "all_predictions" text NOT NULL, "metadata" text NOT NULL, CONSTRAINT "PK_8b0c2a78ca351bf424064ea2c89" PRIMARY KEY ("symbol"))`);
        await queryRunner.query(`CREATE INDEX "IDX_8a0f142d830bb1dd7bff4aae0f" ON "trends_ai_predictions_v2_1" ("last_prediction") `);
        await queryRunner.query(`CREATE INDEX "IDX_8b0c2a78ca351bf424064ea2c8" ON "trends_ai_predictions_v2_1" ("symbol") `);
        await queryRunner.query(`CREATE INDEX "IDX_d9b41abf0df970799750981b23" ON "trends_ai_predictions" ("last_prediction") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_d9b41abf0df970799750981b23"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_8b0c2a78ca351bf424064ea2c8"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_8a0f142d830bb1dd7bff4aae0f"`);
        await queryRunner.query(`DROP TABLE "trends_ai_predictions_v2_1"`);
    }

}
