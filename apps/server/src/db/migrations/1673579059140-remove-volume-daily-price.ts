import { MigrationInterface, QueryRunner } from 'typeorm';

export class removeVolumeDailyPrice1673579059140 implements MigrationInterface {
    name = 'removeVolumeDailyPrice1673579059140';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "daily_prices" DROP COLUMN "volume"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "daily_prices" ADD "volume" double precision NOT NULL`);
    }
}
