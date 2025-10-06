import { MigrationInterface, QueryRunner } from 'typeorm';

export class ScreenerScraper1713454475390 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        // not used anywhere
        await queryRunner.query(`ALTER TABLE watchlist_item DROP COLUMN "lastRecord"`);

        await queryRunner.query(`ALTER TABLE screener ADD COLUMN "percent_change" double precision`);
        await queryRunner.query(`ALTER TABLE screener ADD COLUMN "market_cap" double precision`);
        await queryRunner.query(`ALTER TABLE screener ADD COLUMN "historic_30d_volatility" double precision`);
        await queryRunner.query(`ALTER TABLE screener DROP COLUMN "sector"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE screener ADD COLUMN "sector" character varying`);
        await queryRunner.query(`ALTER TABLE watchlist_item ADD COLUMN "lastRecord" text`);
        await queryRunner.query(`ALTER TABLE screener DROP COLUMN "percent_change"`);
        await queryRunner.query(`ALTER TABLE screener DROP COLUMN "market_cap"`);
        await queryRunner.query(`ALTER TABLE screener DROP COLUMN "historic_30d_volatility"`);
    }
}
