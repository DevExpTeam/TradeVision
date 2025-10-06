import { MigrationInterface, QueryRunner } from "typeorm";

export class AddToUserAffiliateId1722613747928 implements MigrationInterface {
    name = 'AddToUserAffiliateId1722613747928'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "affiliate_id" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "affiliate_id"`);
    }

}
