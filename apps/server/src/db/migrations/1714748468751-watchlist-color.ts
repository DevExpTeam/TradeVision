import { MigrationInterface, QueryRunner } from 'typeorm';

export class WatchlistColor1714748468751 implements MigrationInterface {
    name = 'WatchlistColor1714748468751';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "join_watchlist_to_screener" DROP CONSTRAINT "FK_6e99b768baca9681caea1e5234c"`
        );
        await queryRunner.query(
            `ALTER TABLE "join_watchlist_to_screener" DROP CONSTRAINT "FK_f9d9d891471134c262e494e9734"`
        );
        await queryRunner.query(`ALTER TABLE "watchlist" ADD "color" character varying`);
        await queryRunner.query(
            `ALTER TABLE "join_watchlist_to_screener" ADD CONSTRAINT "FK_f1e1b9d5581053085b6c4b9d035" FOREIGN KEY ("watchlist_id") REFERENCES "watchlist"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
        );
        await queryRunner.query(
            `ALTER TABLE "join_watchlist_to_screener" ADD CONSTRAINT "FK_2dc2a77fb5d0ae78df49714be95" FOREIGN KEY ("screener_id") REFERENCES "screener"("symbol") ON DELETE NO ACTION ON UPDATE NO ACTION`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "join_watchlist_to_screener" DROP CONSTRAINT "FK_2dc2a77fb5d0ae78df49714be95"`
        );
        await queryRunner.query(
            `ALTER TABLE "join_watchlist_to_screener" DROP CONSTRAINT "FK_f1e1b9d5581053085b6c4b9d035"`
        );
        await queryRunner.query(`ALTER TABLE "watchlist" DROP COLUMN "color"`);
        await queryRunner.query(
            `ALTER TABLE "join_watchlist_to_screener" ADD CONSTRAINT "FK_f9d9d891471134c262e494e9734" FOREIGN KEY ("screener_id") REFERENCES "screener"("symbol") ON DELETE NO ACTION ON UPDATE NO ACTION`
        );
        await queryRunner.query(
            `ALTER TABLE "join_watchlist_to_screener" ADD CONSTRAINT "FK_6e99b768baca9681caea1e5234c" FOREIGN KEY ("watchlist_id") REFERENCES "watchlist"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
        );
    }
}
