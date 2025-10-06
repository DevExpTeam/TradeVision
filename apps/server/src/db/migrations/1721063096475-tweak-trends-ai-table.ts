import { MigrationInterface, QueryRunner } from "typeorm";

export class TweakTrendsAiTable1721063096475 implements MigrationInterface {
    name = 'TweakTrendsAiTable1721063096475'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "trends_ai_predictions" DROP COLUMN "last_prediction_date"`);
        await queryRunner.query(`ALTER TABLE "trends_ai_predictions" ADD "last_prediction_date" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "trends_ai_predictions" DROP COLUMN "last_prediction_ts"`);
        await queryRunner.query(`ALTER TABLE "trends_ai_predictions" ADD "last_prediction_ts" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "trends_ai_predictions" DROP COLUMN "last_prediction"`);
        await queryRunner.query(`ALTER TABLE "trends_ai_predictions" ADD "last_prediction" integer NOT NULL`);
        await queryRunner.query(`DROP TYPE "public"."trends_ai_predictions_last_prediction_enum"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "trends_ai_predictions" DROP COLUMN "last_prediction_ts"`);
        await queryRunner.query(`ALTER TABLE "trends_ai_predictions" ADD "last_prediction_ts" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "trends_ai_predictions" DROP COLUMN "last_prediction_date"`);
        await queryRunner.query(`ALTER TABLE "trends_ai_predictions" ADD "last_prediction_date" integer NOT NULL`);
        await queryRunner.query(`CREATE TYPE "public"."trends_ai_predictions_last_prediction_enum" AS ENUM('0', '1', '2', '3')`);
        await queryRunner.query(`ALTER TABLE "trends_ai_predictions" DROP COLUMN "last_prediction"`);
        await queryRunner.query(`ALTER TABLE "trends_ai_predictions" ADD "last_prediction" "public"."trends_ai_predictions_last_prediction_enum" NOT NULL`);
    }

}
