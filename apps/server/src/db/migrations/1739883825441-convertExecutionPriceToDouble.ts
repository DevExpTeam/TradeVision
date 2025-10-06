import { MigrationInterface, QueryRunner } from "typeorm";

export class ConvertExecutionPriceToDouble1739883825441 implements MigrationInterface {
    name = 'ConvertExecutionPriceToDouble1739883825441'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "execution" ALTER COLUMN "price" TYPE double precision USING "price"::double precision`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "execution" ALTER COLUMN "price" TYPE real USING "price"::real`);
    }
}
