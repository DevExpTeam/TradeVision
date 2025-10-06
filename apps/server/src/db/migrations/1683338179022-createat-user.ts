import { MigrationInterface, QueryRunner } from 'typeorm';

export class createatUser1683338179022 implements MigrationInterface {
    name = 'createatUser1683338179022';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "createdAt" integer`);
        await queryRunner.query(`ALTER TABLE "users" ADD "updatedAt" integer DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "subscriptions" ADD "createdAt" integer`);
        await queryRunner.query(`ALTER TABLE "subscriptions" ADD "updatedAt" integer DEFAULT '0'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "subscriptions" DROP COLUMN "updatedAt"`);
        await queryRunner.query(`ALTER TABLE "subscriptions" DROP COLUMN "createdAt"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "updatedAt"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "createdAt"`);
    }
}
