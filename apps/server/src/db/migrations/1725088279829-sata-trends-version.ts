import { MigrationInterface, QueryRunner } from "typeorm";

export class SataTrendsVersion1725088279829 implements MigrationInterface {
    name = 'SataTrendsVersion1725088279829'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_6cb5f12b0ffa964b9d783113e4"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "email_sata_opted_in"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "email_sata_opted_in" character varying NOT NULL DEFAULT 'v3'`);
        await queryRunner.query(`CREATE INDEX "IDX_6cb5f12b0ffa964b9d783113e4" ON "users" ("email_sata_opted_in") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_6cb5f12b0ffa964b9d783113e4"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "email_sata_opted_in"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "email_sata_opted_in" boolean NOT NULL DEFAULT true`);
        await queryRunner.query(`CREATE INDEX "IDX_6cb5f12b0ffa964b9d783113e4" ON "users" ("email_sata_opted_in") `);
    }

}
