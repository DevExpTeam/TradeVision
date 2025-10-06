import { MigrationInterface, QueryRunner } from 'typeorm';

export class Sata1715791802082 implements MigrationInterface {
    name = 'Sata1715791802082';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."sata_alert_type_enum" AS ENUM('flat', 'up', 'down')`);
        await queryRunner.query(
            `CREATE TABLE "sata" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "date" character varying NOT NULL, "symbol" character varying NOT NULL, "name" character varying NOT NULL, "alert_type" "public"."sata_alert_type_enum" NOT NULL DEFAULT 'flat', "score_diff" real NOT NULL, CONSTRAINT "PK_418d112b24ebfb79dca0f7082f2" PRIMARY KEY ("date", "symbol"))`
        );
        await queryRunner.query(
            `CREATE INDEX "IDX_dccede71fde054d17b65b138c1" ON "sata" ("date", "alert_type", "score_diff") `
        );
        await queryRunner.query(`CREATE INDEX "IDX_418d112b24ebfb79dca0f7082f" ON "sata" ("date", "symbol") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_418d112b24ebfb79dca0f7082f"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_dccede71fde054d17b65b138c1"`);
        await queryRunner.query(`DROP TABLE "sata"`);
        await queryRunner.query(`DROP TYPE "public"."sata_alert_type_enum"`);
    }
}
