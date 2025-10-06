import { MigrationInterface, QueryRunner } from "typeorm";

export class AddBrokerColumn1729075169978 implements MigrationInterface {
    name = 'AddBrokerColumn1729075169978'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "trade" ADD "broker" integer NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "trade" DROP COLUMN "broker"`);
    }

}
