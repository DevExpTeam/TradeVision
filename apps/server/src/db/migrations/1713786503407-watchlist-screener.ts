import { MigrationInterface, QueryRunner } from 'typeorm';

export class WatchlistScreener1713786503407 implements MigrationInterface {
    name = 'WatchlistScreener1713786503407';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE TABLE "join_watchlist_to_screener"(
                "createdAt" integer,
                "updatedAt" integer DEFAULT '0',
                "watchlist_id" uuid NOT NULL,
                "screener_id" character varying NOT NULL,
                "name" character varying NOT NULL,
                "order" integer NOT NULL,
                "notes" character varying,
                CONSTRAINT "PK_d6af646a9479df4c940064e753f" PRIMARY KEY
                    ("watchlist_id", "screener_id")
            )`
        );
        await queryRunner.query(
            `ALTER TABLE "join_watchlist_to_screener"
             ADD CONSTRAINT "FK_6e99b768baca9681caea1e5234c"
                FOREIGN KEY ("watchlist_id") REFERENCES "watchlist"("id")
                ON DELETE NO ACTION
                ON UPDATE NO ACTION`
        );
        await queryRunner.query(
            `ALTER TABLE "join_watchlist_to_screener"
             ADD CONSTRAINT "FK_f9d9d891471134c262e494e9734"
                FOREIGN KEY ("screener_id") REFERENCES "screener"("symbol")
                ON DELETE NO ACTION
                ON UPDATE NO ACTION`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "join_watchlist_to_screener" DROP CONSTRAINT "FK_f9d9d891471134c262e494e9734"`
        );
        await queryRunner.query(
            `ALTER TABLE "join_watchlist_to_screener" DROP CONSTRAINT "FK_6e99b768baca9681caea1e5234c"`
        );
        await queryRunner.query(`DROP TABLE "join_watchlist_to_screener"`);
    }
}
