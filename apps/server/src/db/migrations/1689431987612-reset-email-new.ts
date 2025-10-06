import { MigrationInterface, QueryRunner } from 'typeorm';

export class resetEmailNew1689431987612 implements MigrationInterface {
    name = 'resetEmailNew1689431987612';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "reset_email_tokens" ALTER COLUMN "new_email" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "reset_email_tokens" ALTER COLUMN "new_email" SET DEFAULT NOT NULL`);
    }
}
