import { MigrationInterface, QueryRunner } from "typeorm";

export class Server1733396655727 implements MigrationInterface {
    name = 'Server1733396655727'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "free_month_granted" boolean NOT NULL DEFAULT false`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "free_month_granted"`);
    }

}
