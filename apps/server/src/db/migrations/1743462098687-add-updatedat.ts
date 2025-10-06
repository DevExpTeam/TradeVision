import { MigrationInterface, QueryRunner } from "typeorm";

export class AddUpdatedat1743462098687 implements MigrationInterface {
    name = 'AddUpdatedat1743462098687'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "earnings" ADD "createdAt" integer`);
        await queryRunner.query(`ALTER TABLE "earnings" ADD "updatedAt" integer DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "dividends" ADD "createdAt" integer`);
        await queryRunner.query(`ALTER TABLE "dividends" ADD "updatedAt" integer DEFAULT '0'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "dividends" DROP COLUMN "updatedAt"`);
        await queryRunner.query(`ALTER TABLE "dividends" DROP COLUMN "createdAt"`);
        await queryRunner.query(`ALTER TABLE "earnings" DROP COLUMN "updatedAt"`);
        await queryRunner.query(`ALTER TABLE "earnings" DROP COLUMN "createdAt"`);
    }

}
