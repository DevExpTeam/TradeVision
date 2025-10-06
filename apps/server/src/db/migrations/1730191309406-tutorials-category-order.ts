import { MigrationInterface, QueryRunner } from "typeorm";

export class TutorialsCategoryOrder1730191309406 implements MigrationInterface {
    name = 'TutorialsCategoryOrder1730191309406'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "tutorials" ADD "category_order" integer NOT NULL DEFAULT '-1'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "tutorials" DROP COLUMN "category_order"`);
    }

}
