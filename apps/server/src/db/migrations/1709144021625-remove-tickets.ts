import { MigrationInterface, QueryRunner } from 'typeorm';

export class removeTickets1709144021625 implements MigrationInterface {
    name = 'removeTickets1709144021625';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "ticket_engagement" DROP CONSTRAINT "FK_f1d97a1b9b903b64b70608a810c"`);
        await queryRunner.query(`ALTER TABLE "ticket_engagement" DROP CONSTRAINT "FK_cf6c505506be3f7acb364d126a6"`);
        await queryRunner.query(`DROP TABLE "ticket_engagement"`);
        await queryRunner.query(`DROP TABLE "ticket"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE TABLE IF NOT EXISTS "ticket" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" character varying NOT NULL, "content" character varying, "delivery_epoch" bigint, "images" character varying array, "ticket_number" integer NOT NULL, "count" integer NOT NULL DEFAULT '0', "ticket_type" character varying NOT NULL, CONSTRAINT "PK_d9a0835407701eb86f874474b7c" PRIMARY KEY ("id"))`
        );
        await queryRunner.query(
            `CREATE TABLE IF NOT EXISTS "ticket_engagement" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "ticketId" uuid NOT NULL, "userId" uuid NOT NULL, "engagement_type" character varying NOT NULL, CONSTRAINT "PK_fb10da8dfeef312fbe74815b36b" PRIMARY KEY ("id"))`
        );
        await queryRunner.query(
            `ALTER TABLE "ticket_engagement" ADD CONSTRAINT "FK_f1d97a1b9b903b64b70608a810c" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
        );
        await queryRunner.query(
            `ALTER TABLE "ticket_engagement" ADD CONSTRAINT "FK_cf6c505506be3f7acb364d126a6" FOREIGN KEY ("ticketId") REFERENCES "ticket"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
        );
    }
}
