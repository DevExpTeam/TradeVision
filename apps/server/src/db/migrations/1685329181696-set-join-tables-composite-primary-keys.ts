import { MigrationInterface, QueryRunner } from 'typeorm';

export class setJoinTablesCompositePrimaryKeys1685329181696 implements MigrationInterface {
    name = 'setJoinTablesCompositePrimaryKeys1685329181696';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "join_users_to_watchlist" DROP CONSTRAINT "PK_5d65f42e9f9339f6368e3270cfd"`
        );
        await queryRunner.query(`ALTER TABLE "join_users_to_watchlist" DROP COLUMN "id"`);
        await queryRunner.query(
            `ALTER TABLE "join_watchlist_to_watchlist_item" DROP CONSTRAINT "PK_680e45ef06a277ae58964852609"`
        );
        await queryRunner.query(`ALTER TABLE "join_watchlist_to_watchlist_item" DROP COLUMN "id"`);
        await queryRunner.query(
            `ALTER TABLE "join_users_to_watchlist" ADD CONSTRAINT "PK_ff42a605bdaee9405e781169ec6" PRIMARY KEY ("user_id", "watchlist_id")`
        );
        await queryRunner.query(
            `ALTER TABLE "join_watchlist_to_watchlist_item" ADD CONSTRAINT "PK_17ff0ac0f1c5dcab6c783d2e72e" PRIMARY KEY ("watchlist_id", "watchlist_item_id")`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "join_watchlist_to_watchlist_item" DROP CONSTRAINT "PK_17ff0ac0f1c5dcab6c783d2e72e"`
        );
        await queryRunner.query(
            `ALTER TABLE "join_users_to_watchlist" DROP CONSTRAINT "PK_ff42a605bdaee9405e781169ec6"`
        );
        await queryRunner.query(
            `ALTER TABLE "join_watchlist_to_watchlist_item" ADD "id" uuid NOT NULL DEFAULT uuid_generate_v4()`
        );
        await queryRunner.query(
            `ALTER TABLE "join_watchlist_to_watchlist_item" ADD CONSTRAINT "PK_680e45ef06a277ae58964852609" PRIMARY KEY ("id")`
        );
        await queryRunner.query(
            `ALTER TABLE "join_users_to_watchlist" ADD "id" uuid NOT NULL DEFAULT uuid_generate_v4()`
        );
        await queryRunner.query(
            `ALTER TABLE "join_users_to_watchlist" ADD CONSTRAINT "PK_5d65f42e9f9339f6368e3270cfd" PRIMARY KEY ("id")`
        );
    }
}
