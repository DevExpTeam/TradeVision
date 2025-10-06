import { MigrationInterface, QueryRunner } from 'typeorm';

export class removeAdjustedDailyStockFields1673578861053 implements MigrationInterface {
    name = 'removeAdjustedDailyStockFields1673578861053';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "daily_prices" DROP COLUMN "adjusted_closing_price"`);
        await queryRunner.query(`ALTER TABLE "daily_prices" DROP COLUMN "adjusted_high_price"`);
        await queryRunner.query(`ALTER TABLE "daily_prices" DROP COLUMN "adjusted_low_price"`);
        await queryRunner.query(`ALTER TABLE "daily_prices" DROP COLUMN "adjusted_open_price"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "daily_prices" ADD "adjusted_open_price" double precision NOT NULL`);
        await queryRunner.query(`ALTER TABLE "daily_prices" ADD "adjusted_low_price" double precision NOT NULL`);
        await queryRunner.query(`ALTER TABLE "daily_prices" ADD "adjusted_high_price" double precision NOT NULL`);
        await queryRunner.query(`ALTER TABLE "daily_prices" ADD "adjusted_closing_price" double precision NOT NULL`);
    }
}
