import { MigrationInterface, QueryRunner } from "typeorm";

export class Tutorials1728654175246 implements MigrationInterface {
    name = 'Tutorials1728654175246'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "tutorials" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "id" SERIAL NOT NULL, "title" character varying NOT NULL, "description" character varying NOT NULL, "category" character varying NOT NULL, "video_url" character varying NOT NULL, CONSTRAINT "PK_e9152ab79d78c6a5e4c7bd47f61" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "tutorials"`);
    }

}
