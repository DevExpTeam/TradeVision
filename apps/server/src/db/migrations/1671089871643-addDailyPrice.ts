import { MigrationInterface, QueryRunner } from 'typeorm';

export class addDailyPrice1671089871643 implements MigrationInterface {
    name = 'addDailyPrice1671089871643';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE TABLE IF NOT EXISTS "daily_prices" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "symbol" character varying NOT NULL, "trade_date" character varying NOT NULL, "adjusted_closing_price" double precision NOT NULL, "adjusted_high_price" double precision NOT NULL, "adjusted_low_price" double precision NOT NULL, "adjusted_open_price" double precision NOT NULL, "volume" double precision NOT NULL, "unadjusted_closing_price" double precision NOT NULL, "unadjusted_high_price" double precision NOT NULL, "unadjusted_low_price" double precision NOT NULL, "unadjusted_open_price" double precision NOT NULL, "unadjusted_volume" double precision NOT NULL, CONSTRAINT "PK_1b6cac059deedf463fb347fc18e" PRIMARY KEY ("symbol", "trade_date"))`
        );
        await queryRunner.query(`ALTER TABLE IF EXISTS "stock" RENAME TO "screener"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS "daily_prices"`);
        await queryRunner.query(`ALTER TABLE IF EXISTS "screener" RENAME TO "stock"`);
    }
}
