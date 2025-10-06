import { MigrationInterface, QueryRunner } from "typeorm";

export class DividendsTable1742939393075 implements MigrationInterface {
    name = 'DividendsTable1742939393075'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "dividends" ("ticker" character varying NOT NULL, "date" character varying NOT NULL, "id" character varying NOT NULL, "currency" character varying NOT NULL, "cusip" character varying, "dividend" character varying NOT NULL, "dividend_prior" character varying, "dividend_type" character varying NOT NULL, "dividend_yield" character varying, "end_regular_dividend" boolean NOT NULL, "ex_dividend_date" character varying NOT NULL, "exchange" character varying NOT NULL, "frequency" integer NOT NULL, "importance" integer NOT NULL, "isin" character varying, "name" character varying NOT NULL, "notes" character varying, "payable_date" character varying NOT NULL, "record_date" character varying NOT NULL, "updated" integer NOT NULL, CONSTRAINT "PK_35a0db17476948c3e7a509bc84c" PRIMARY KEY ("ticker", "date"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "dividends"`);
    }

}
