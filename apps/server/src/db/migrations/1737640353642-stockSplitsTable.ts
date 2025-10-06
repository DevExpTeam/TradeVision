import { MigrationInterface, QueryRunner } from "typeorm";

export class StockSplitsTable1737640353642 implements MigrationInterface {
    name = 'StockSplitsTable1737640353642'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "stock_splits" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "ts" integer NOT NULL, "symbol" character varying NOT NULL, "ratio" real NOT NULL, CONSTRAINT "PK_1db1d2a068f16d7aea939939e10" PRIMARY KEY ("id"))`);
        await queryRunner.query(`INSERT INTO "stock_splits" (ts, symbol, ratio) VALUES (EXTRACT(EPOCH FROM NOW())::int, 'INITIALIZE', 0)`)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "stock_splits"`);
    }

}
