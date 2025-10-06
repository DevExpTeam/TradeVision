import { MigrationInterface, QueryRunner } from 'typeorm';

export class removeEvents1709226350140 implements MigrationInterface {
    name = 'removeEvents1709226350140';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "event"`);
        await queryRunner.query(`DROP TYPE IF EXISTS "public"."event_event_type_enum"`);
        await queryRunner.query(`DROP TYPE "public"."event_period_enum"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."event_period_enum" AS ENUM('quarter', 'day')`);
        await queryRunner.query(`CREATE TYPE "public"."event_event_type_enum" AS ENUM('earnings', 'dividend')`);
        await queryRunner.query(
            `CREATE TABLE IF NOT EXISTS "event" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "symbol" character varying NOT NULL, "event_type" "public"."event_event_type_enum" NOT NULL, "date_id" character varying NOT NULL, "period" "public"."event_period_enum" NOT NULL, "start_date" character varying(10) NOT NULL, "end_date" character varying(10), "start_epoch" integer NOT NULL, "end_epoch" integer, "metadata" text, CONSTRAINT "PK_36413a210486eacb79b465ee0a9" PRIMARY KEY ("symbol", "event_type", "date_id", "period"))`
        );
    }
}
