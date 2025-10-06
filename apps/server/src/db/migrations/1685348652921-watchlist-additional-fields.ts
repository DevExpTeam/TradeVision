import { MigrationInterface, QueryRunner } from 'typeorm';

export class watchlistAdditionalFields1685348652921 implements MigrationInterface {
    name = 'watchlistAdditionalFields1685348652921';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "watchlist" ADD "is_public" boolean NOT NULL DEFAULT false`);
        await queryRunner.query(`ALTER TABLE "watchlist" ADD "signup_required" boolean NOT NULL DEFAULT true`);
        await queryRunner.query(`ALTER TABLE "watchlist" ADD "subscription_required" boolean NOT NULL DEFAULT false`);
        await queryRunner.query(`CREATE TYPE "public"."users_role_enum" AS ENUM('admin', 'user')`);
        await queryRunner.query(`ALTER TABLE "users" ADD "role" "public"."users_role_enum" NOT NULL DEFAULT 'user'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "role"`);
        await queryRunner.query(`DROP TYPE "public"."users_role_enum"`);
        await queryRunner.query(`ALTER TABLE "watchlist" DROP COLUMN "subscription_required"`);
        await queryRunner.query(`ALTER TABLE "watchlist" DROP COLUMN "signup_required"`);
        await queryRunner.query(`ALTER TABLE "watchlist" DROP COLUMN "is_public"`);
    }
}
