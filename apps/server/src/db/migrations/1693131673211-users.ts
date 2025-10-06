import { MigrationInterface, QueryRunner } from 'typeorm';

export class users1693131673211 implements MigrationInterface {
    name = 'users1693131673211';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE TABLE IF NOT EXISTS "users_email_token" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" uuid NOT NULL, "referer" integer NOT NULL, "verification_code" character varying NOT NULL, "verification_code_expires" character varying NOT NULL, "token" character varying, "token_expires" character varying, "new_email" character varying, "is_used" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_4c0aa830b9a1d5c628f913379d7" PRIMARY KEY ("id"))`
        );
        await queryRunner.query(`ALTER TABLE "users" ADD "password" character varying`);
        await queryRunner.query(
            `ALTER TABLE "users_email_token" ADD CONSTRAINT "FK_bc80c69494136e85e52b409f1ac" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users_email_token" DROP CONSTRAINT "FK_bc80c69494136e85e52b409f1ac"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "password"`);
        await queryRunner.query(`DROP TABLE "users_email_token"`);
    }
}
