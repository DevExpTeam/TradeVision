import { MigrationInterface, QueryRunner } from 'typeorm';

export class chatIdUser1700754512422 implements MigrationInterface {
    name = 'chatIdUser1700754512422';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "chat_id" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "chat_id"`);
    }
}
