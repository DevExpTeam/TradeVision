import { MigrationInterface, QueryRunner } from "typeorm";

export class StockScreener1730936935748 implements MigrationInterface {
    name = 'StockScreener1730936935748'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "screener" ADD "has_options" boolean`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "has_options"`);
    }

}
