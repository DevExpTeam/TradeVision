import { MigrationInterface, QueryRunner } from "typeorm";

export class UnusualTradeExtra1744890167038 implements MigrationInterface {
    name = 'UnusualTradeExtra1744890167038'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "unusual_trade" ADD "avg_price" real`);
        await queryRunner.query(`ALTER TABLE "unusual_trade" ADD "bid_at_exec" real`);
        await queryRunner.query(`ALTER TABLE "unusual_trade" ADD "ask_at_exec" real`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "unusual_trade" DROP COLUMN "ask_at_exec"`);
        await queryRunner.query(`ALTER TABLE "unusual_trade" DROP COLUMN "bid_at_exec"`);
        await queryRunner.query(`ALTER TABLE "unusual_trade" DROP COLUMN "avg_price"`);
    }

}
