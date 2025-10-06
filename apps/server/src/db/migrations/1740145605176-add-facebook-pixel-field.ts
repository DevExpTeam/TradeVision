import { MigrationInterface, QueryRunner } from "typeorm";

export class AddFacebookPixelField1740145605176 implements MigrationInterface {
    name = 'AddFacebookPixelField1740145605176'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "fbclid" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "fbp" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "fbp"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "fbclid"`);
    }

}
