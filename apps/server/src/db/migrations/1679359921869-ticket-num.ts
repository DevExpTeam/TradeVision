import { MigrationInterface, QueryRunner } from 'typeorm';

export class ticketNum1679359921869 implements MigrationInterface {
    name = 'ticketNum1679359921869';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "ticket" ADD "ticket_number" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "ticket" ALTER COLUMN "images" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "ticket" ALTER COLUMN "images" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "ticket" DROP COLUMN "ticket_number"`);
    }
}
