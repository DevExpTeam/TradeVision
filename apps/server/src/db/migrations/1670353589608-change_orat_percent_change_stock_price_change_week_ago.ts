import { MigrationInterface, QueryRunner } from 'typeorm';

export class changeOratPercentChangeStockPriceChangeWeekAgo1670353589608 implements MigrationInterface {
    name = 'changeOratPercentChangeStockPriceChangeWeekAgo1670353589608';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "stock" RENAME COLUMN "stock_price_change_week_ago" TO "percent_change_stock_price_change_week_ago"`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "stock" RENAME COLUMN "percent_change_stock_price_change_week_ago" TO "stock_price_change_week_ago"`
        );
    }
}
