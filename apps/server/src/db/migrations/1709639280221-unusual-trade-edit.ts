import { MigrationInterface, QueryRunner } from 'typeorm';

export class unusualTradeEdit1709639280221 implements MigrationInterface {
    name = 'unusualTradeEdit1709639280221';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_38a882e2f13993bd222698a63a"`);
        await queryRunner.query(`ALTER TABLE "unusual_trade" DROP COLUMN "trade"`);
        await queryRunner.query(`ALTER TABLE "unusual_trade" ADD "is_put" boolean NOT NULL`);
        await queryRunner.query(`ALTER TABLE "unusual_trade" ADD "is_buy" boolean NOT NULL`);
        await queryRunner.query(`ALTER TABLE "unusual_trade" ADD "oi" integer`);
        await queryRunner.query(`ALTER TABLE "unusual_trade" ADD "volume" integer`);
        await queryRunner.query(
            `CREATE INDEX "IDX_8f9cd88fabaff92de2e2a2cdc3" ON "unusual_trade" ("date", "contract", "ticker", "is_put", "is_buy", "less_than_million", "sentiment", "strike", "last_price", "expiration", "otm", "pop") `
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_8f9cd88fabaff92de2e2a2cdc3"`);
        await queryRunner.query(`ALTER TABLE "unusual_trade" DROP COLUMN "volume"`);
        await queryRunner.query(`ALTER TABLE "unusual_trade" DROP COLUMN "oi"`);
        await queryRunner.query(`ALTER TABLE "unusual_trade" DROP COLUMN "is_buy"`);
        await queryRunner.query(`ALTER TABLE "unusual_trade" DROP COLUMN "is_put"`);
        await queryRunner.query(`ALTER TABLE "unusual_trade" ADD "trade" character varying(100) NOT NULL`);
        await queryRunner.query(
            `CREATE INDEX "IDX_38a882e2f13993bd222698a63a" ON "unusual_trade" ("date", "ticker", "contract", "expiration", "strike", "last_price", "sentiment", "otm", "pop", "less_than_million") `
        );
    }
}
