import { MigrationInterface, QueryRunner } from "typeorm";

export class AddBackupColumns1738677683383 implements MigrationInterface {
    name = 'AddBackupColumns1738677683383'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "execution" ADD "originalQuantity" real`);
        await queryRunner.query(`ALTER TABLE "execution" ADD "originalStrike" real`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "execution" DROP COLUMN "originalStrike"`);
        await queryRunner.query(`ALTER TABLE "execution" DROP COLUMN "originalQuantity"`);
    }
}
