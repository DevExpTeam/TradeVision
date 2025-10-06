import { MigrationInterface, QueryRunner } from 'typeorm';

export class removeDailyPrices1709560804070 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query('DROP TABLE daily_prices');
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE TABLE IF NOT EXISTS "daily_prices" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "symbol" character varying NOT NULL, "trade_date" character varying NOT NULL, "unadjusted_closing_price" double precision NOT NULL, "unadjusted_high_price" double precision NOT NULL, "unadjusted_low_price" double precision NOT NULL, "unadjusted_open_price" double precision NOT NULL, "unadjusted_volume" double precision NOT NULL, CONSTRAINT "PK_1b6cac059deedf463fb347fc18e" PRIMARY KEY ("symbol", "trade_date"))`
        );
    }
}
