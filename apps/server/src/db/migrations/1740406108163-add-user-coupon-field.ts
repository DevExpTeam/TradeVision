import { MigrationInterface, QueryRunner } from "typeorm";

export class AddUserCouponField1740406108163 implements MigrationInterface {
    name = 'AddUserCouponField1740406108163'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "coupon" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "coupon"`);
    }

}
