import { MigrationInterface, QueryRunner } from 'typeorm';

export class ExecutionQuantityToFloat1731517044495 implements MigrationInterface {
    name = 'ExecutionQuantityToFloat1731517044495';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "execution"
            ALTER COLUMN "quantity" TYPE real
            USING "quantity"::real
        `);
        await queryRunner.query(`
            ALTER TABLE "trade"
            ALTER COLUMN "volume" TYPE real
            USING "volume"::real
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "execution"
            ALTER COLUMN "quantity" TYPE integer
            USING "quantity"::integer
        `);

        await queryRunner.query(`
            ALTER TABLE "trade"
            ALTER COLUMN "volume" TYPE integer
            USING "volume"::integer
        `);
    }
}
