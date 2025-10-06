import { MigrationInterface, QueryRunner } from 'typeorm';

export class ChangeExecutionTSType1731345042807 implements MigrationInterface {
    name = 'ChangeExecutionTSType1731345042807';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "execution"
            ALTER COLUMN "ts" TYPE integer USING "ts"::integer
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "execution"
            ALTER COLUMN "ts" TYPE bigint USING "ts"::bigint
        `);
    }
}
