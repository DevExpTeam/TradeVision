import { MigrationInterface, QueryRunner } from 'typeorm';

export class IncludeNamePopularRecent1718814091960 implements MigrationInterface {
    name = 'IncludeNamePopularRecent1718814091960';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "popular_ticker" DROP CONSTRAINT "FK_0bfd84ae8ce6f51d6fb31100c3e"`);
        await queryRunner.query(`ALTER TABLE "recent_ticker" DROP CONSTRAINT "FK_57160c09e38c5e7ec2f3c47e870"`);
        await queryRunner.query(`ALTER TABLE "popular_ticker" RENAME COLUMN "screenerSymbol" TO "name"`);
        await queryRunner.query(`ALTER TABLE "recent_ticker" RENAME COLUMN "screenerSymbol" TO "name"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "recent_ticker" RENAME COLUMN "name" TO "screenerSymbol"`);
        await queryRunner.query(`ALTER TABLE "popular_ticker" RENAME COLUMN "name" TO "screenerSymbol"`);
        await queryRunner.query(
            `ALTER TABLE "recent_ticker" ADD CONSTRAINT "FK_57160c09e38c5e7ec2f3c47e870" FOREIGN KEY ("screenerSymbol") REFERENCES "screener"("symbol") ON DELETE NO ACTION ON UPDATE NO ACTION`
        );
        await queryRunner.query(
            `ALTER TABLE "popular_ticker" ADD CONSTRAINT "FK_0bfd84ae8ce6f51d6fb31100c3e" FOREIGN KEY ("screenerSymbol") REFERENCES "screener"("symbol") ON DELETE NO ACTION ON UPDATE NO ACTION`
        );
    }
}
