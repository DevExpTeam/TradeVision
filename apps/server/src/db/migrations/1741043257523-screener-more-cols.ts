import { MigrationInterface, QueryRunner } from "typeorm";

export class ScreenerMoreCols1741043257523 implements MigrationInterface {
    name = 'ScreenerMoreCols1741043257523'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "screener" ADD "trendai_last_updated" double precision`);
        await queryRunner.query(`ALTER TABLE "screener" ADD "trendai_last_prediction" integer`);
        await queryRunner.query(`ALTER TABLE "screener" ADD "support_last_updated" double precision`);
        await queryRunner.query(`ALTER TABLE "screener" ADD "support" real`);
        await queryRunner.query(`ALTER TABLE "screener" ADD "resistance" real`);
        await queryRunner.query(`ALTER TABLE "screener" ADD "iv_rank" integer`);
        await queryRunner.query(`ALTER TABLE "screener" ADD "sector" integer`);
        await queryRunner.query(`CREATE INDEX "IDX_effc750fa26cc813fbdd11ca03" ON "screener" ("security_type") `);
        await queryRunner.query(`CREATE INDEX "IDX_cd627aa082ddf1f1ab0251f4f5" ON "screener" ("stock_price_current") `);
        await queryRunner.query(`CREATE INDEX "IDX_15a9d3c192094b7afa03123194" ON "screener" ("standard_deviation") `);
        await queryRunner.query(`CREATE INDEX "IDX_36a0a9e63b39ff6df5fed441bf" ON "screener" ("options_volume") `);
        await queryRunner.query(`CREATE INDEX "IDX_6219403c75554b1fc44c5b6aba" ON "screener" ("open_interest") `);
        await queryRunner.query(`CREATE INDEX "IDX_63ba52472d6046a741e8a24957" ON "screener" ("iv_percentile_1_yr") `);
        await queryRunner.query(`CREATE INDEX "IDX_0546a411266280482cd0121e24" ON "screener" ("next_earnings_date_epoch") `);
        await queryRunner.query(`CREATE INDEX "IDX_3aa86d037630fe46479ff2cb24" ON "screener" ("beta_1_yr") `);
        await queryRunner.query(`CREATE INDEX "IDX_06541d5503a9ed0ff57f7f3c22" ON "screener" ("percent_change") `);
        await queryRunner.query(`CREATE INDEX "IDX_da79af10988b2eac0d400a5f64" ON "screener" ("market_cap") `);
        await queryRunner.query(`CREATE INDEX "IDX_bb031fa74062d2c38ffcc5516e" ON "screener" ("has_options") `);
        await queryRunner.query(`CREATE INDEX "IDX_ae166a6cfded08786c7eb71d5c" ON "screener" ("trendai_last_prediction") `);
        await queryRunner.query(`CREATE INDEX "IDX_0d5b7860b9fb39aaf8f79ef7ce" ON "screener" ("support") `);
        await queryRunner.query(`CREATE INDEX "IDX_1d5ae091e104b01a7122721e09" ON "screener" ("resistance") `);
        await queryRunner.query(`CREATE INDEX "IDX_c38434ee7622f0d3498da67642" ON "screener" ("iv_rank") `);
        await queryRunner.query(`CREATE INDEX "IDX_ab4889470262fbcc940e5e7e4e" ON "screener" ("sector") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_ab4889470262fbcc940e5e7e4e"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_c38434ee7622f0d3498da67642"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_1d5ae091e104b01a7122721e09"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_0d5b7860b9fb39aaf8f79ef7ce"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_ae166a6cfded08786c7eb71d5c"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_bb031fa74062d2c38ffcc5516e"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_da79af10988b2eac0d400a5f64"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_06541d5503a9ed0ff57f7f3c22"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_3aa86d037630fe46479ff2cb24"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_0546a411266280482cd0121e24"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_63ba52472d6046a741e8a24957"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_6219403c75554b1fc44c5b6aba"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_36a0a9e63b39ff6df5fed441bf"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_15a9d3c192094b7afa03123194"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_cd627aa082ddf1f1ab0251f4f5"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_effc750fa26cc813fbdd11ca03"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "sector"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "iv_rank"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "resistance"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "support"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "support_last_updated"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "trendai_last_prediction"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "trendai_last_updated"`);
    }

}
