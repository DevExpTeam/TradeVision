import { MigrationInterface, QueryRunner } from 'typeorm';

export class featureBugTicketType1679358451247 implements MigrationInterface {
    name = 'featureBugTicketType1679358451247';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "ticket" ADD "ticket_type" character varying NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "ticket" DROP COLUMN "ticket_type"`);
    }
}
