import { MigrationInterface, QueryRunner } from "typeorm";

export class WatchlistSort1743157207951 implements MigrationInterface {
    name = 'WatchlistSort1743157207951'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "watchlist" ADD "sort" text NOT NULL DEFAULT '{"field":"marketCap","direction":"desc"}'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "watchlist" DROP COLUMN "sort"`);
    }

}
