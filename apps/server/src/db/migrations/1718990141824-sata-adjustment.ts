import { MigrationInterface, QueryRunner } from "typeorm";

export class SataAdjustment1718990141824 implements MigrationInterface {
    name = 'SataAdjustment1718990141824'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."sata_alert_security_type_enum" AS ENUM('Stock', 'ETF')`);
        await queryRunner.query(`ALTER TABLE "sata_alert" ADD "security_type" "public"."sata_alert_security_type_enum" NOT NULL DEFAULT 'Stock'`);
        await queryRunner.query(`ALTER TABLE "sata_alert" ADD "score" integer NOT NULL DEFAULT '-1'`);
        await queryRunner.query(`CREATE INDEX "IDX_f06524d1f7a2ef00e830cc5023" ON "sata_alert" ("date", "security_type") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_f06524d1f7a2ef00e830cc5023"`);
        await queryRunner.query(`ALTER TABLE "sata_alert" DROP COLUMN "score"`);
        await queryRunner.query(`ALTER TABLE "sata_alert" DROP COLUMN "security_type"`);
        await queryRunner.query(`DROP TYPE "public"."sata_alert_security_type_enum"`);
    }
}
