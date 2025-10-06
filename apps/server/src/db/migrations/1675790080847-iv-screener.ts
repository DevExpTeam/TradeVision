import { MigrationInterface, QueryRunner } from 'typeorm';

export class ivScreener1675790080847 implements MigrationInterface {
    name = 'ivScreener1675790080847';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "screener" ADD "iv" double precision`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "screener" DROP COLUMN "iv"`);
    }
}
