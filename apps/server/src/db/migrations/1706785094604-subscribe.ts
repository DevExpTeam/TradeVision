import { MigrationInterface, QueryRunner } from 'typeorm';

export class subscribe1706785094604 implements MigrationInterface {
    name = 'subscribe1706785094604';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE TABLE IF NOT EXISTS "subscribe" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "id" SERIAL NOT NULL, "email" character varying, CONSTRAINT "UQ_ccd17da54ad3367a752be476971" UNIQUE ("email"), CONSTRAINT "PK_3e91e772184cd3feb30688ef1b8" PRIMARY KEY ("id"))`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "subscribe"`);
    }
}
