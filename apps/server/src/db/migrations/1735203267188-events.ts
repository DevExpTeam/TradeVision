import { MigrationInterface, QueryRunner } from "typeorm";

export class Events1735203267188 implements MigrationInterface {
    name = 'Events1735203267188'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "event" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "id" SERIAL NOT NULL, "actual" character varying, "country" character varying NOT NULL, "estimate" character varying, "event" character varying NOT NULL, "impact" character varying NOT NULL, "prev" character varying, "date" character varying NOT NULL, "unit" character varying, CONSTRAINT "PK_30c2f3bbaf6d34a55f8ae6e4614" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_0ea032b78ec2dcd115f3f1efc4" ON "event" ("date", "event", "impact") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_0ea032b78ec2dcd115f3f1efc4"`);
        await queryRunner.query(`DROP TABLE "event"`);
    }

}
