import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateCustomTradeStrategyTable1739199900483 implements MigrationInterface {
    name = 'CreateCustomTradeStrategyTable1739199900483'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "custom_trade_strategy" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "ownerId" uuid NOT NULL, CONSTRAINT "PK_09d14ba42fcda484b6278f28d5f" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "execution" ADD "customStrategyId" uuid`);
        await queryRunner.query(`ALTER TABLE "custom_trade_strategy" ADD CONSTRAINT "FK_f5bb30e4c28a681ba77f2536883" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "execution" ADD CONSTRAINT "FK_c8efc61778aae9881a0ea6bc645" FOREIGN KEY ("customStrategyId") REFERENCES "custom_trade_strategy"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "execution" DROP CONSTRAINT "FK_c8efc61778aae9881a0ea6bc645"`);
        await queryRunner.query(`ALTER TABLE "custom_trade_strategy" DROP CONSTRAINT "FK_f5bb30e4c28a681ba77f2536883"`);
        await queryRunner.query(`ALTER TABLE "execution" DROP COLUMN "customStrategyId"`);
        await queryRunner.query(`DROP TABLE "custom_trade_strategy"`);
    }

}
