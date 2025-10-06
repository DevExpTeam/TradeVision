import { MigrationInterface, QueryRunner } from "typeorm";

export class DeleteTradeVolumeColumn1740158098771 implements MigrationInterface {
    name = 'DeleteTradeVolumeColumn1740158098771'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "trade" DROP COLUMN "volume"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "trade" ADD "volume" real`);
    }

}
