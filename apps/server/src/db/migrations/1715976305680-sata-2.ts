import { MigrationInterface, QueryRunner } from 'typeorm';

export class Sata21715976305680 implements MigrationInterface {
    name = 'Sata21715976305680';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE sata RENAME TO sata_alert;`);

        await queryRunner.query(
            `CREATE TABLE "sata_score" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "date" character varying NOT NULL, "symbol" character varying NOT NULL, "band_1" smallint NOT NULL, "band_2" smallint NOT NULL, "band_3" smallint NOT NULL, "band_4" smallint NOT NULL, "band_5" smallint NOT NULL, "band_6" smallint NOT NULL, "band_7" smallint NOT NULL, "band_8" smallint NOT NULL, "band_9" smallint NOT NULL, "band_10" smallint NOT NULL, "total_score" smallint NOT NULL, CONSTRAINT "PK_6eb5e89808f6c4ac48508c7d22d" PRIMARY KEY ("date", "symbol"))`
        );
        await queryRunner.query(`CREATE INDEX "IDX_6eb5e89808f6c4ac48508c7d22" ON "sata_score" ("date", "symbol") `);
        await queryRunner.query(
            `CREATE INDEX "IDX_51d584bf1860cb2f0718fcef34" ON "sata_alert" ("date", "alert_type", "score_diff") `
        );
        await queryRunner.query(`CREATE INDEX "IDX_d8bc5f92d9c4696f52fda17389" ON "sata_alert" ("date", "symbol") `);
        await queryRunner.query(`ALTER TABLE "users" ADD "email_sata_opted_in" boolean NOT NULL DEFAULT false`);
        await queryRunner.query(`CREATE INDEX "IDX_6cb5f12b0ffa964b9d783113e4" ON "users" ("email_sata_opted_in") `);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_97672ac88f789774dd47f7c8be" ON "users" ("email") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE sata_alert RENAME TO sata;`);

        await queryRunner.query(`DROP INDEX "public"."IDX_97672ac88f789774dd47f7c8be"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_6cb5f12b0ffa964b9d783113e4"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "email_sata_opted_in"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_d8bc5f92d9c4696f52fda17389"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_51d584bf1860cb2f0718fcef34"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_6eb5e89808f6c4ac48508c7d22"`);
        await queryRunner.query(`DROP TABLE "sata_score"`);
    }
}
