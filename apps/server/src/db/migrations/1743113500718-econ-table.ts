import { MigrationInterface, QueryRunner } from "typeorm";

export class EconTable1743113500718 implements MigrationInterface {
    name = 'EconTable1743113500718'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "economics" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "date" character varying NOT NULL, "country" character varying NOT NULL, "impact" character varying NOT NULL, "event" character varying NOT NULL, "datetime" character varying NOT NULL, "actual" character varying, "estimate" character varying, "prev" character varying, "unit" character varying, CONSTRAINT "PK_08d4055590b6e75541f30e01a53" PRIMARY KEY ("date", "country", "impact", "event"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "economics"`);
    }

}
