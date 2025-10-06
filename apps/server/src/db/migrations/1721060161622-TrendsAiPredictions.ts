import { MigrationInterface, QueryRunner } from "typeorm";

export class TrendsAiPredictions1721060161622 implements MigrationInterface {
    name = 'TrendsAiPredictions1721060161622'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."trends_ai_predictions_last_prediction_enum" AS ENUM('0', '1', '2', '3')`);
        await queryRunner.query(`CREATE TABLE "trends_ai_predictions" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "symbol" character varying NOT NULL, "last_prediction" "public"."trends_ai_predictions_last_prediction_enum" NOT NULL, "last_prediction_ts" character varying NOT NULL, "last_prediction_date" integer NOT NULL, "all_predictions" text NOT NULL, CONSTRAINT "PK_b6df9e214459b1769b0df26dd73" PRIMARY KEY ("symbol"))`);
        await queryRunner.query(`CREATE INDEX "IDX_d9b41abf0df970799750981b23" ON "trends_ai_predictions" ("last_prediction") `);
        await queryRunner.query(`CREATE INDEX "IDX_b6df9e214459b1769b0df26dd7" ON "trends_ai_predictions" ("symbol") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "trends_ai_predictions"`);
        await queryRunner.query(`DROP TYPE "public"."trends_ai_predictions_last_prediction_enum"`);
    }

}
