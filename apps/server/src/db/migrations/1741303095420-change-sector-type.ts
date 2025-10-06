import { MigrationInterface, QueryRunner } from "typeorm";

export class ChangeSectorType1741303095420 implements MigrationInterface {
    name = 'ChangeSectorType1741303095420'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_ab4889470262fbcc940e5e7e4e"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "sector"`);
        await queryRunner.query(`ALTER TABLE "screener" ADD "sector" character varying`);
        await queryRunner.query(`CREATE INDEX "IDX_ab4889470262fbcc940e5e7e4e" ON "screener" ("sector") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_ab4889470262fbcc940e5e7e4e"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "sector"`);
        await queryRunner.query(`ALTER TABLE "screener" ADD "sector" integer`);
        await queryRunner.query(`CREATE INDEX "IDX_ab4889470262fbcc940e5e7e4e" ON "screener" ("sector") `);
    }

}
