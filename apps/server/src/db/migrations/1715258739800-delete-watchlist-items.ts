import { MigrationInterface, QueryRunner } from 'typeorm';

export class DeleteWatchlistItems1715258739800 implements MigrationInterface {
    name = 'DeleteWatchlistItems1715258739800';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "join_watchlist_to_watchlist_item"`);
        await queryRunner.query(`DROP TABLE "watchlist_item"`);
        await queryRunner.query(`DROP TYPE "public"."watchlist_item_watchlist_item_type_enum"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TYPE "public"."watchlist_item_watchlist_item_type_enum" AS ENUM (
                'Stock',
                'Options'
            )`);
        await queryRunner.query(`CREATE TABLE "public"."watchlist_item" (
            "symbol" character varying NOT NULL,
            "watchlist_item_type" "public"."watchlist_item_watchlist_item_type_enum" NOT NULL,
            "currentRecord" "text",
            "createdAt" integer,
            "updatedAt" integer DEFAULT 0
        )`);

        await queryRunner.query(`CREATE TABLE "public"."join_watchlist_to_watchlist_item" (
            "watchlist_id" character varying NOT NULL,
            "watchlist_item_id" character varying NOT NULL,
            "name" character varying NOT NULL,
            "order" integer NOT NULL,
            "notes" character varying,
            "watchlistId" "uuid",
            "watchlistItemSymbol" character varying,
            "createdAt" integer,
            "updatedAt" integer DEFAULT 0
        )`);

        await queryRunner.query(`
        ALTER TABLE ONLY "public"."watchlist_item"
            ADD CONSTRAINT "PK_5ed3cd909d2b50a1770834f4771" PRIMARY KEY ("symbol");
        `);

        await queryRunner.query(`
            ALTER TABLE ONLY "public"."join_watchlist_to_watchlist_item"
        ADD CONSTRAINT "PK_17ff0ac0f1c5dcab6c783d2e72e" PRIMARY KEY ("watchlist_id", "watchlist_item_id");
        `);

        await queryRunner.query(`
        ALTER TABLE ONLY "public"."join_watchlist_to_watchlist_item"
        ADD CONSTRAINT "FK_c76fde9317462f31ab9e11e221d" FOREIGN KEY ("watchlistId") REFERENCES "public"."watchlist"("id");
    `);

        await queryRunner.query(`
        ALTER TABLE ONLY "public"."join_watchlist_to_watchlist_item"
        ADD CONSTRAINT "FK_d25d1b9359300c9053b27c904fe" FOREIGN KEY ("watchlistItemSymbol") REFERENCES "public"."watchlist_item"("symbol");
    `);
    }
}
