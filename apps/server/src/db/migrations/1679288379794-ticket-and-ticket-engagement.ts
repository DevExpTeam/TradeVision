import { MigrationInterface, QueryRunner } from 'typeorm';

export class ticketAndTicketEngagement1679288379794 implements MigrationInterface {
    name = 'ticketAndTicketEngagement1679288379794';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE TABLE IF NOT EXISTS "ticket" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" character varying NOT NULL, "content" character varying, "delivery_epoch" bigint, "images" character varying array NOT NULL, "userId" uuid NOT NULL, "count" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_d9a0835407701eb86f874474b7c" PRIMARY KEY ("id"))`
        );
        await queryRunner.query(
            `CREATE TABLE IF NOT EXISTS "ticket_engagement" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "ticketId" uuid NOT NULL, "userId" uuid NOT NULL, "engagement_type" character varying NOT NULL, CONSTRAINT "PK_fb10da8dfeef312fbe74815b36b" PRIMARY KEY ("id"))`
        );
        await queryRunner.query(
            `ALTER TABLE "ticket" ADD CONSTRAINT "FK_0e01a7c92f008418bad6bad5919" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "ticket" DROP CONSTRAINT "FK_0e01a7c92f008418bad6bad5919"`);
        await queryRunner.query(`DROP TABLE "ticket_engagement"`);
        await queryRunner.query(`DROP TABLE "ticket"`);
    }
}
