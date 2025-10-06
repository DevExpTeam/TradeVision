import { MigrationInterface, QueryRunner } from "typeorm";

export class Updates1720085614296 implements MigrationInterface {
    name = 'Updates1720085614296'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "updates" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "id" SERIAL NOT NULL, "title" character varying NOT NULL, "subtitle" character varying NOT NULL, "image_url" character varying, "button_1_text" character varying, "button_1_link" character varying, "button_2_text" character varying, "expiration_epoch" integer NOT NULL, "is_it_helpful" integer NOT NULL DEFAULT '0', "is_not_helpful" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_6029912acac4189b62b8b57c880" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "updates"`);
    }

}
