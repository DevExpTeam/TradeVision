import { MigrationInterface, QueryRunner } from 'typeorm';

export class watchlistWatchlistItems1685314155691 implements MigrationInterface {
    name = 'watchlistWatchlistItems1685314155691';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE TYPE "public"."join_users_to_watchlist_permission_enum" AS ENUM('Read', 'Write')`
        );
        await queryRunner.query(
            `CREATE TABLE IF NOT EXISTS "join_users_to_watchlist" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" character varying NOT NULL, "watchlist_id" character varying NOT NULL, "permission" "public"."join_users_to_watchlist_permission_enum" NOT NULL, "userId" uuid, "watchlistId" uuid, CONSTRAINT "PK_5d65f42e9f9339f6368e3270cfd" PRIMARY KEY ("id"))`
        );
        await queryRunner.query(
            `CREATE TYPE "public"."watchlist_item_watchlist_item_type_enum" AS ENUM('Stock', 'Options')`
        );
        await queryRunner.query(
            `CREATE TABLE IF NOT EXISTS "watchlist_item" ("symbol" character varying NOT NULL, "watchlist_item_type" "public"."watchlist_item_watchlist_item_type_enum" NOT NULL, "currentRecord" text, "lastRecord" text, CONSTRAINT "PK_5ed3cd909d2b50a1770834f4771" PRIMARY KEY ("symbol"))`
        );
        await queryRunner.query(
            `CREATE TABLE IF NOT EXISTS "join_watchlist_to_watchlist_item" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "watchlist_id" character varying NOT NULL, "watchlist_item_id" character varying NOT NULL, "name" character varying NOT NULL, "order" integer NOT NULL, "notes" character varying, "watchlistId" uuid, "watchlistItemSymbol" character varying, CONSTRAINT "PK_680e45ef06a277ae58964852609" PRIMARY KEY ("id"))`
        );
        await queryRunner.query(
            `CREATE TYPE "public"."watchlist_watchlist_item_type_enum" AS ENUM('Stock', 'Options')`
        );
        await queryRunner.query(
            `CREATE TABLE IF NOT EXISTS "watchlist" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "description" character varying, "watchlist_item_type" "public"."watchlist_watchlist_item_type_enum" NOT NULL, "ownerId" uuid, CONSTRAINT "PK_0c8c0dbcc8d379117138e71ad5b" PRIMARY KEY ("id"))`
        );
        await queryRunner.query(
            `ALTER TABLE "join_users_to_watchlist" ADD CONSTRAINT "FK_468508ec98a06ce23ad9f7a2009" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
        );
        await queryRunner.query(
            `ALTER TABLE "join_users_to_watchlist" ADD CONSTRAINT "FK_caa9f136cb0d6bafab8b8ea21e8" FOREIGN KEY ("watchlistId") REFERENCES "watchlist"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
        );
        await queryRunner.query(
            `ALTER TABLE "join_watchlist_to_watchlist_item" ADD CONSTRAINT "FK_c76fde9317462f31ab9e11e221d" FOREIGN KEY ("watchlistId") REFERENCES "watchlist"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
        );
        await queryRunner.query(
            `ALTER TABLE "join_watchlist_to_watchlist_item" ADD CONSTRAINT "FK_d25d1b9359300c9053b27c904fe" FOREIGN KEY ("watchlistItemSymbol") REFERENCES "watchlist_item"("symbol") ON DELETE NO ACTION ON UPDATE NO ACTION`
        );
        await queryRunner.query(
            `ALTER TABLE "watchlist" ADD CONSTRAINT "FK_c8e3553833d8d467d2d8a9de970" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "watchlist" DROP CONSTRAINT "FK_c8e3553833d8d467d2d8a9de970"`);
        await queryRunner.query(
            `ALTER TABLE "join_watchlist_to_watchlist_item" DROP CONSTRAINT "FK_d25d1b9359300c9053b27c904fe"`
        );
        await queryRunner.query(
            `ALTER TABLE "join_watchlist_to_watchlist_item" DROP CONSTRAINT "FK_c76fde9317462f31ab9e11e221d"`
        );
        await queryRunner.query(
            `ALTER TABLE "join_users_to_watchlist" DROP CONSTRAINT "FK_caa9f136cb0d6bafab8b8ea21e8"`
        );
        await queryRunner.query(
            `ALTER TABLE "join_users_to_watchlist" DROP CONSTRAINT "FK_468508ec98a06ce23ad9f7a2009"`
        );
        await queryRunner.query(`DROP TABLE "watchlist"`);
        await queryRunner.query(`DROP TYPE "public"."watchlist_watchlist_item_type_enum"`);
        await queryRunner.query(`DROP TABLE "join_watchlist_to_watchlist_item"`);
        await queryRunner.query(`DROP TABLE "watchlist_item"`);
        await queryRunner.query(`DROP TYPE "public"."watchlist_item_watchlist_item_type_enum"`);
        await queryRunner.query(`DROP TABLE "join_users_to_watchlist"`);
        await queryRunner.query(`DROP TYPE "public"."join_users_to_watchlist_permission_enum"`);
    }
}
