import { MigrationInterface, QueryRunner } from "typeorm";

export class TradesImport1722260437479 implements MigrationInterface {
    name = 'TradesImport1722260437479'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "trades" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "ts" bigint NOT NULL, "trades" character varying NOT NULL, "pnl" real NOT NULL, "commission" real NOT NULL, "volume" integer, "executions" integer, "screenerSymbol" character varying, "ownerId" uuid, CONSTRAINT "UQ_2c84f02e20f8cc745fa55f2e8ee" UNIQUE ("trades"), CONSTRAINT "PK_c6d7c36a837411ba5194dc58595" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_2c84f02e20f8cc745fa55f2e8e" ON "trades" ("trades") `);
        await queryRunner.query(`ALTER TABLE "trades" ADD CONSTRAINT "FK_a604ff4b3965b6198fce9e09ae2" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "trades" DROP CONSTRAINT "FK_a604ff4b3965b6198fce9e09ae2"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_2c84f02e20f8cc745fa55f2e8e"`);
        await queryRunner.query(`DROP TABLE "trades"`);
    }

}
