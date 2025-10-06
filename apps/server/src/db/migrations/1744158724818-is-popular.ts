import { MigrationInterface, QueryRunner } from "typeorm";

export class IsPopular1744158724818 implements MigrationInterface {
    name = 'IsPopular1744158724818'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "screener" ADD "is_popular" boolean`);
        await queryRunner.query(`CREATE INDEX "IDX_8d46cf8e10ebd5cb0d0ba4355d" ON "screener" ("is_popular") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_8d46cf8e10ebd5cb0d0ba4355d"`);
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "is_popular"`);
    }

}
