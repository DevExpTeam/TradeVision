import { MigrationInterface, QueryRunner } from "typeorm";

export class AddSettlementId1740145386461 implements MigrationInterface {
    name = 'AddSettlementId1740145386461'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "execution" ADD "settlementId" uuid`);

    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "execution" DROP COLUMN "settlementId"`);
    }

}
