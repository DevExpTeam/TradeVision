import { MigrationInterface, QueryRunner } from "typeorm";

export class UserFirebaseId1720004795347 implements MigrationInterface {
    name = 'UserFirebaseId1720004795347'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "firebase_id" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "firebase_id"`);
    }

}
