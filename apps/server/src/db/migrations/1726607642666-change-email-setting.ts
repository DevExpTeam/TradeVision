import { MigrationInterface, QueryRunner } from "typeorm";

export class ChangeEmailSetting1726607642666 implements MigrationInterface {
    name = 'ChangeEmailSetting1726607642666'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "email_sata_opted_in" SET DEFAULT 'a0'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "email_sata_opted_in" SET DEFAULT 'v3'`);
    }

}
