import { MigrationInterface, QueryRunner } from "typeorm";

export class NewPredictionTable1722536475528 implements MigrationInterface {
    name = 'NewPredictionTable1722536475528'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "trends_ai" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "symbol" character varying NOT NULL, "last_prediction" integer NOT NULL, "last_prediction_date" character varying NOT NULL, "last_prediction_ts" integer NOT NULL, "all_predictions" text NOT NULL, "version" character varying, "metadata" text NOT NULL, CONSTRAINT "PK_3862fc60859165dbed1f3a69d06" PRIMARY KEY ("symbol"))`);
        await queryRunner.query(`CREATE INDEX "IDX_6c044a30949dfc61817bbed579" ON "trends_ai" ("last_prediction") `);
        await queryRunner.query(`CREATE INDEX "IDX_7503c10db90fe03cc44d59da8f" ON "trends_ai" ("version") `);
        await queryRunner.query(`CREATE INDEX "IDX_3862fc60859165dbed1f3a69d0" ON "trends_ai" ("symbol") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_3862fc60859165dbed1f3a69d0"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_7503c10db90fe03cc44d59da8f"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_6c044a30949dfc61817bbed579"`);
        await queryRunner.query(`DROP TABLE "trends_ai"`);
    }

}
