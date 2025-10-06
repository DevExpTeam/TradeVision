import { MigrationInterface, QueryRunner } from 'typeorm';

export class watchlistExtendBaseEntity1685320421977 implements MigrationInterface {
    name = 'watchlistExtendBaseEntity1685320421977';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "join_users_to_watchlist" ADD "createdAt" integer`);
        await queryRunner.query(`ALTER TABLE "join_users_to_watchlist" ADD "updatedAt" integer DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "watchlist_item" ADD "createdAt" integer`);
        await queryRunner.query(`ALTER TABLE "watchlist_item" ADD "updatedAt" integer DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "join_watchlist_to_watchlist_item" ADD "createdAt" integer`);
        await queryRunner.query(`ALTER TABLE "join_watchlist_to_watchlist_item" ADD "updatedAt" integer DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "watchlist" ADD "createdAt" integer`);
        await queryRunner.query(`ALTER TABLE "watchlist" ADD "updatedAt" integer DEFAULT '0'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "watchlist" DROP COLUMN "updatedAt"`);
        await queryRunner.query(`ALTER TABLE "watchlist" DROP COLUMN "createdAt"`);
        await queryRunner.query(`ALTER TABLE "join_watchlist_to_watchlist_item" DROP COLUMN "updatedAt"`);
        await queryRunner.query(`ALTER TABLE "join_watchlist_to_watchlist_item" DROP COLUMN "createdAt"`);
        await queryRunner.query(`ALTER TABLE "watchlist_item" DROP COLUMN "updatedAt"`);
        await queryRunner.query(`ALTER TABLE "watchlist_item" DROP COLUMN "createdAt"`);
        await queryRunner.query(`ALTER TABLE "join_users_to_watchlist" DROP COLUMN "updatedAt"`);
        await queryRunner.query(`ALTER TABLE "join_users_to_watchlist" DROP COLUMN "createdAt"`);
    }
}
