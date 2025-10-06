import { MigrationInterface, QueryRunner } from "typeorm";

export class TutorialsVideoUrlNullable1736763271173 implements MigrationInterface {
    name = 'TutorialsVideoUrlNullable1736763271173'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "tutorials" ALTER COLUMN "video_url" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "tutorials" ALTER COLUMN "video_url" SET NOT NULL`);
    }

}
