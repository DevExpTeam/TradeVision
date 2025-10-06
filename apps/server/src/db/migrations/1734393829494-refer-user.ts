import { MigrationInterface, QueryRunner } from "typeorm";

export class ReferUser1734393829494 implements MigrationInterface {
    name = 'ReferUser1734393829494'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "refer_id" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "refer_link" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "refer_link"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "refer_id"`);
    }

}
