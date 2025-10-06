import { MigrationInterface, QueryRunner } from "typeorm";

export class SupportHistory1733319911872 implements MigrationInterface {
    name = 'SupportHistory1733319911872'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "support_resistance" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "date" character varying NOT NULL, "symbol" character varying NOT NULL, "cws" real, "pws" real, "last_updated_date_epoch" double precision NOT NULL, CONSTRAINT "PK_ec8ebcc477f5cd34940edd4406d" PRIMARY KEY ("date", "symbol"))`);
        await queryRunner.query(`CREATE INDEX "IDX_ec8ebcc477f5cd34940edd4406" ON "support_resistance" ("date", "symbol") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_ec8ebcc477f5cd34940edd4406"`);
        await queryRunner.query(`DROP TABLE "support_resistance"`);
    }

}
