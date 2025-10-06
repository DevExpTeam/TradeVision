import { MigrationInterface, QueryRunner } from 'typeorm';

export class unusualTrade1708012555765 implements MigrationInterface {
    name = 'unusualTrade1708012555765';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE TABLE IF NOT EXISTS "unusual_trade" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "id" SERIAL NOT NULL, "ts" bigint NOT NULL, "date" character varying(10) NOT NULL, "ticker" character varying(10) NOT NULL, "contract" character varying(21) NOT NULL, "expiration" character varying(10) NOT NULL, "strike" real NOT NULL, "last_price" real NOT NULL, "sentiment" smallint NOT NULL, "otm" real NOT NULL, "trade" character varying(100) NOT NULL, "pop" real NOT NULL, "premium" real NOT NULL, "less_than_million" boolean NOT NULL, "size" smallint NOT NULL, "relative_size" smallint NOT NULL, CONSTRAINT "PK_0c817f8989b87d3b38c73b1d4e0" PRIMARY KEY ("id"))`
        );
        await queryRunner.query(
            `CREATE INDEX "IDX_38a882e2f13993bd222698a63a" ON "unusual_trade" ("date", "contract", "ticker", "less_than_million", "sentiment", "strike", "last_price", "expiration", "otm", "pop") `
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_38a882e2f13993bd222698a63a"`);
        await queryRunner.query(`DROP TABLE "unusual_trade"`);
    }
}
