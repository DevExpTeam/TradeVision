import { MigrationInterface, QueryRunner } from 'typeorm';

export class barchartSchemaMigration1674546387067 implements MigrationInterface {
    name = 'barchartSchemaMigration1674546387067';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "stock_price_week_ago"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "percent_change_stock_price_change_week_ago"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "call_open_interest"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "put_open_interest"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "call_volume"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "put_volume"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "next_dividend_date_epoch"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "weeks_till_next_earnings"`);
        await queryRunner.query(`ALTER TABLE "screener" ADD "standard_deviation" double precision`);
        await queryRunner.query(`ALTER TABLE "screener" ADD "options_volume" double precision`);
        await queryRunner.query(`ALTER TABLE "screener" ADD "put_call_options_ratio" double precision`);
        await queryRunner.query(`ALTER TABLE "screener" ADD "ex_dividend_date_epoch" double precision`);
        await queryRunner.query(`ALTER TABLE "screener" ADD "next_earnings_date_epoch" double precision`);
        await queryRunner.query(`ALTER TABLE "screener" ADD "weighted_alpha" double precision`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "weighted_alpha"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "next_earnings_date_epoch"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "ex_dividend_date_epoch"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "put_call_options_ratio"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "options_volume"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "standard_deviation"`);
        await queryRunner.query(`ALTER TABLE "screener" ADD "weeks_till_next_earnings" double precision`);
        await queryRunner.query(`ALTER TABLE "screener" ADD "next_dividend_date_epoch" double precision`);
        await queryRunner.query(`ALTER TABLE "screener" ADD "put_volume" double precision`);
        await queryRunner.query(`ALTER TABLE "screener" ADD "call_volume" double precision`);
        await queryRunner.query(`ALTER TABLE "screener" ADD "put_open_interest" double precision`);
        await queryRunner.query(`ALTER TABLE "screener" ADD "call_open_interest" double precision`);
        await queryRunner.query(
            `ALTER TABLE "screener" ADD "percent_change_stock_price_change_week_ago" double precision`
        );
        await queryRunner.query(`ALTER TABLE "screener" ADD "stock_price_week_ago" double precision`);
    }
}
