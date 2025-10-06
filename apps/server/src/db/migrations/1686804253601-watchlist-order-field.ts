import { MigrationInterface, QueryRunner } from 'typeorm';

export class watchlistOrderField1686804253601 implements MigrationInterface {
    name = 'watchlistOrderField1686804253601';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "watchlist" ADD "order" integer NOT NULL DEFAULT '-1'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "watchlist" DROP COLUMN "order"`);
    }
}
