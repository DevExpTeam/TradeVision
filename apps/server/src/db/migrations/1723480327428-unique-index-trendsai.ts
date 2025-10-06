import { MigrationInterface, QueryRunner } from "typeorm";

export class UniqueIndexTrendsai1723480327428 implements MigrationInterface {
    name = 'UniqueIndexTrendsai1723480327428'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_6481e95e1702878498ca709f62" ON "trends_ai" ("symbol", "version") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_6481e95e1702878498ca709f62"`);
    }

}
