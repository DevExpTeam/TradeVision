import { MigrationInterface, QueryRunner } from 'typeorm';

export class userFlags1689126619422 implements MigrationInterface {
    name = 'userFlags1689126619422';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "flags" text`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "flags"`);
    }
}
