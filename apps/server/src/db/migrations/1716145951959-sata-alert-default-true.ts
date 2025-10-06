import { MigrationInterface, QueryRunner } from 'typeorm';

export class Sata1716145951959 implements MigrationInterface {
    name = 'Sata1716145951959';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "email_sata_opted_in" SET DEFAULT true;`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "email_sata_opted_in" SET DEFAULT false;`);
    }
}
