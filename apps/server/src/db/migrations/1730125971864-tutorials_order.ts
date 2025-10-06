import { MigrationInterface, QueryRunner } from "typeorm";

export class TutorialsOrder1730125971864 implements MigrationInterface {
    name = 'TutorialsOrder1730125971864'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "tutorials" ADD "order" integer NOT NULL DEFAULT '-1'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "tutorials" DROP COLUMN "order"`);
    }

}
