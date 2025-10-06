import { MigrationInterface, QueryRunner } from "typeorm";

export class ScreenerTrendsAiPerf1743369916005 implements MigrationInterface {
    name = 'ScreenerTrendsAiPerf1743369916005'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "screener" ADD "trendai_perf_filter" boolean`);
        await queryRunner.query(`ALTER TABLE "screener" ADD "trendai_returns" double precision`);
        await queryRunner.query(`ALTER TABLE "screener" ADD "trendai_buy_and_hold_returns" double precision`);
        await queryRunner.query(`CREATE INDEX "IDX_8849e6ca5bfbb8cb311ef01a47" ON "screener" ("trendai_perf_filter") `);
        await queryRunner.query(`CREATE INDEX "IDX_5fd44fcbc4302e58b1a668eb5a" ON "screener" ("trendai_returns") `);
        await queryRunner.query(`CREATE INDEX "IDX_54ff7c0f3b0477bdd67e46abee" ON "screener" ("trendai_buy_and_hold_returns") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_54ff7c0f3b0477bdd67e46abee"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_5fd44fcbc4302e58b1a668eb5a"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_8849e6ca5bfbb8cb311ef01a47"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "trendai_buy_and_hold_returns"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "trendai_returns"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "trendai_perf_filter"`);
    }

}
