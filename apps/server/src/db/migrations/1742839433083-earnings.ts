import { MigrationInterface, QueryRunner } from "typeorm";

export class Earnings1742839433083 implements MigrationInterface {
    name = 'Earnings1742839433083'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "earnings" ("ticker" character varying NOT NULL, "date" character varying NOT NULL, "id" character varying NOT NULL, "currency" character varying NOT NULL, "cusip" character varying, "date_confirmed" integer NOT NULL, "eps" character varying NOT NULL, "eps_est" character varying, "eps_prior" character varying, "eps_surprise" character varying, "eps_surprise_percent" character varying, "eps_type" character varying NOT NULL, "exchange" character varying NOT NULL, "importance" integer NOT NULL, "isin" character varying, "name" character varying NOT NULL, "notes" character varying, "period" character varying NOT NULL, "period_year" integer NOT NULL, "revenue" character varying NOT NULL, "revenue_est" character varying, "revenue_prior" character varying, "revenue_surprise" character varying, "revenue_surprise_percent" character varying, "revenue_type" character varying NOT NULL, "time" character varying NOT NULL, "updated" integer NOT NULL, CONSTRAINT "PK_02f555e2d5afb5534cd9dabac0c" PRIMARY KEY ("ticker", "date"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "earnings"`);
    }
}
