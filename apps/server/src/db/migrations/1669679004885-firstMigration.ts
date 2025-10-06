import { MigrationInterface, QueryRunner } from 'typeorm';

export class firstMigration1669679004885 implements MigrationInterface {
    name = 'firstMigration1669679004885';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE TABLE IF NOT EXISTS "option" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "symbol" character varying NOT NULL, "stock_symbol" character varying NOT NULL, "expiry_date_epoch" integer NOT NULL, "is_put" boolean NOT NULL, "strike_price_x1000" integer NOT NULL, "bid" double precision, "bid_size" double precision, "ask" double precision, "ask_size" double precision, "iv" double precision, "open_interest" double precision, "volume" double precision, "delta" double precision, "gamma" double precision, "theta" double precision, "rho" double precision, "vega" double precision, "theo" double precision, "change" double precision, "open" double precision, "high" double precision, "low" double precision, "tick" character varying, "last_trade_price" double precision, "percent_change" double precision, "prev_day_close" double precision, CONSTRAINT "PK_3c8fbecea050e8701e2ead400b0" PRIMARY KEY ("symbol"))`
        );
        await queryRunner.query(
            `CREATE TABLE IF NOT EXISTS "stock" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "symbol" character varying NOT NULL, "name" character varying, "sector" character varying, "security_type" character varying, "stock_price_current" double precision, "stock_price_week_ago" double precision, "stock_price_change_week_ago" double precision, "open_interest" double precision, "call_open_interest" double precision, "put_open_interest" double precision, "call_volume" double precision, "put_volume" double precision, "iv_percentile_1_yr" double precision, "next_dividend_date_epoch" double precision, "next_earnings_date_epoch" double precision, "last_earnings_date_epoch" double precision, "beta_1_yr" double precision, "last_updated_date_epoch" double precision, CONSTRAINT "PK_8216f0ad859c53c0706e1e1f05f" PRIMARY KEY ("symbol"))`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "stock"`);
        await queryRunner.query(`DROP TABLE "option"`);
    }
}
