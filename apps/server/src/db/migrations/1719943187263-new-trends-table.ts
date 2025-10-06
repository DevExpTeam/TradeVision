import { MigrationInterface, QueryRunner } from "typeorm";

export class NewTrendsTable1719943187263 implements MigrationInterface {
    name = 'NewTrendsTable1719943187263'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."trends_alert_security_type_enum" AS ENUM('Stock', 'ETF')`);
        await queryRunner.query(`CREATE TYPE "public"."trends_alert_alert_type_enum" AS ENUM('flat', 'up', 'down', 'breakout_1', 'breakout_2', 'breakout_3', 'breakout_4', 'breakout_5', 'breakout_6', 'breakdown_1', 'breakdown_2', 'breakdown_3', 'breakdown_4', 'breakdown_5', 'breakdown_6')`);
        await queryRunner.query(`CREATE TABLE "trends_alert" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "date" character varying NOT NULL, "symbol" character varying NOT NULL, "name" character varying NOT NULL, "security_type" "public"."trends_alert_security_type_enum" NOT NULL DEFAULT 'Stock', "alert_type" "public"."trends_alert_alert_type_enum" NOT NULL DEFAULT 'flat', "market_cap" double precision NOT NULL, "score" integer NOT NULL DEFAULT '-1', "score_diff" integer NOT NULL, CONSTRAINT "PK_a05beb4f4d1d4764f04d3abed95" PRIMARY KEY ("date", "symbol"))`);
        await queryRunner.query(`CREATE INDEX "IDX_562513ab91219402f5495681f8" ON "trends_alert" ("date", "alert_type", "score_diff") `);
        await queryRunner.query(`CREATE INDEX "IDX_a05beb4f4d1d4764f04d3abed9" ON "trends_alert" ("date", "symbol") `);
        await queryRunner.query(`CREATE INDEX "IDX_25a809d6ef6e37f2e45f1566c5" ON "trends_alert" ("date", "security_type") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_25a809d6ef6e37f2e45f1566c5"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_a05beb4f4d1d4764f04d3abed9"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_562513ab91219402f5495681f8"`);
        await queryRunner.query(`DROP TABLE "trends_alert"`);
        await queryRunner.query(`DROP TYPE "public"."trends_alert_alert_type_enum"`);
        await queryRunner.query(`DROP TYPE "public"."trends_alert_security_type_enum"`);
    }

}
