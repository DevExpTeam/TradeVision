import { MigrationInterface, QueryRunner } from 'typeorm';

export class resetEmailNewTable1689218650788 implements MigrationInterface {
    name = 'resetEmailNewTable1689218650788';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE TABLE IF NOT EXISTS "reset_email_tokens" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" uuid NOT NULL, "verification_code" character varying NOT NULL, "verification_code_expires" character varying NOT NULL, "token" character varying, "token_expires" character varying, "new_email" character varying NOT NULL, "is_used" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_b05a67c058e86513ff59ca2d9fd" PRIMARY KEY ("id"))`
        );
        await queryRunner.query(
            `ALTER TABLE "reset_email_tokens" ADD CONSTRAINT "FK_a556e6b4889add7d9ef823d6bb7" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "reset_email_tokens" DROP CONSTRAINT "FK_a556e6b4889add7d9ef823d6bb7"`);
        await queryRunner.query(`DROP TABLE "reset_email_tokens"`);
    }
}
