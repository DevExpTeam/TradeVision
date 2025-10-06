import { MigrationInterface, QueryRunner } from "typeorm";

export class ScreenerTrendsaiDateCol1741048344420 implements MigrationInterface {
    name = 'ScreenerTrendsaiDateCol1741048344420'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "screener" ADD "trendai_last_prediction_date" character varying`);
        await queryRunner.query(`CREATE INDEX "IDX_a54b2ab28f31993c79e1ed618a" ON "screener" ("trendai_last_prediction_date") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_a54b2ab28f31993c79e1ed618a"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "trendai_last_prediction_date"`);
    }

}
