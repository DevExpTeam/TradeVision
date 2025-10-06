import { MigrationInterface, QueryRunner } from 'typeorm';

export class eventsRefactor1699025336303 implements MigrationInterface {
    name = 'eventsRefactor1699025336303';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."event_period_enum" AS ENUM('quarter', 'day')`);
        await queryRunner.query(`CREATE TYPE "public"."event_event_type_enum" AS ENUM('earnings', 'dividend')`);
        await queryRunner.query(`DROP TABLE IF EXISTS "event"`);
        await queryRunner.query(
            `CREATE TABLE IF NOT EXISTS "event" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "symbol" character varying NOT NULL, "event_type" "public"."event_event_type_enum" NOT NULL, "date_id" character varying NOT NULL, "period" "public"."event_period_enum" NOT NULL, "start_date" character varying(10) NOT NULL, "end_date" character varying(10), "start_epoch" integer NOT NULL, "end_epoch" integer, "metadata" text, CONSTRAINT "PK_36413a210486eacb79b465ee0a9" PRIMARY KEY ("symbol", "event_type", "date_id", "period"))`
        );
        await queryRunner.query(`ALTER TYPE "public"."users_role_enum" RENAME TO "users_role_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."users_role_enum" AS ENUM('admin', 'user', 'subscribed_user')`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "role" DROP DEFAULT`);
        await queryRunner.query(
            `ALTER TABLE "users" ALTER COLUMN "role" TYPE "public"."users_role_enum" USING "role"::"text"::"public"."users_role_enum"`
        );
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'user'`);
        await queryRunner.query(`DROP TYPE "public"."users_role_enum_old"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."users_role_enum_old" AS ENUM('admin', 'user')`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "role" DROP DEFAULT`);
        await queryRunner.query(
            `ALTER TABLE "users" ALTER COLUMN "role" TYPE "public"."users_role_enum_old" USING "role"::"text"::"public"."users_role_enum_old"`
        );
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'user'`);
        await queryRunner.query(`DROP TYPE "public"."users_role_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."users_role_enum_old" RENAME TO "users_role_enum"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "event"`);
        await queryRunner.query(`DROP TYPE "public"."event_period_enum"`);
    }
}
