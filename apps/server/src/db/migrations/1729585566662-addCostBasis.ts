import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCostBasis1729585566662 implements MigrationInterface {
    name = 'AddCostBasis1729585566662'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "dailypnl" ADD "costBasis" real NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "dailypnl" DROP COLUMN "costBasis"`);
    }

}
