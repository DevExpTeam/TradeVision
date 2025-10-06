import { MigrationInterface, QueryRunner } from 'typeorm';

export class SataMarketCap1716145951859 implements MigrationInterface {
    name = 'SataMarketCap1716145951859';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_dccede71fde054d17b65b138c1"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_418d112b24ebfb79dca0f7082f"`);
        await queryRunner.query(`ALTER TABLE "sata_alert" ADD "market_cap" double precision NOT NULL`);
        await queryRunner.query(`DROP INDEX "public"."IDX_51d584bf1860cb2f0718fcef34"`);
        await queryRunner.query(`ALTER TYPE "public"."sata_alert_type_enum" RENAME TO "sata_alert_type_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."sata_alert_alert_type_enum" AS ENUM('flat', 'up', 'down')`);
        await queryRunner.query(`ALTER TABLE "sata_alert" ALTER COLUMN "alert_type" DROP DEFAULT`);
        await queryRunner.query(
            `ALTER TABLE "sata_alert" ALTER COLUMN "alert_type" TYPE "public"."sata_alert_alert_type_enum" USING "alert_type"::"text"::"public"."sata_alert_alert_type_enum"`
        );
        await queryRunner.query(`ALTER TABLE "sata_alert" ALTER COLUMN "alert_type" SET DEFAULT 'flat'`);
        await queryRunner.query(`DROP TYPE "public"."sata_alert_type_enum_old"`);
        await queryRunner.query(
            `CREATE INDEX "IDX_51d584bf1860cb2f0718fcef34" ON "sata_alert" ("date", "alert_type", "score_diff") `
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_51d584bf1860cb2f0718fcef34"`);
        await queryRunner.query(`CREATE TYPE "public"."sata_alert_type_enum_old" AS ENUM('flat', 'up', 'down')`);
        await queryRunner.query(`ALTER TABLE "sata_alert" ALTER COLUMN "alert_type" DROP DEFAULT`);
        await queryRunner.query(
            `ALTER TABLE "sata_alert" ALTER COLUMN "alert_type" TYPE "public"."sata_alert_type_enum_old" USING "alert_type"::"text"::"public"."sata_alert_type_enum_old"`
        );
        await queryRunner.query(`ALTER TABLE "sata_alert" ALTER COLUMN "alert_type" SET DEFAULT 'flat'`);
        await queryRunner.query(`DROP TYPE "public"."sata_alert_alert_type_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."sata_alert_type_enum_old" RENAME TO "sata_alert_type_enum"`);
        await queryRunner.query(
            `CREATE INDEX "IDX_51d584bf1860cb2f0718fcef34" ON "sata_alert" ("date", "alert_type", "score_diff") `
        );
        await queryRunner.query(`ALTER TABLE "sata_alert" DROP COLUMN "market_cap"`);
        await queryRunner.query(`CREATE INDEX "IDX_418d112b24ebfb79dca0f7082f" ON "sata_alert" ("date", "symbol") `);
        await queryRunner.query(
            `CREATE INDEX "IDX_dccede71fde054d17b65b138c1" ON "sata_alert" ("date", "alert_type", "score_diff") `
        );
    }
}
