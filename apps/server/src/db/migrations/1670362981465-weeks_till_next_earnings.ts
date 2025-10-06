import { MigrationInterface, QueryRunner } from 'typeorm';

export class weeksTillNextEarnings1670362981465 implements MigrationInterface {
    name = 'weeksTillNextEarnings1670362981465';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "stock" RENAME COLUMN "next_earnings_date_epoch" TO "weeks_till_next_earnings"`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "stock" RENAME COLUMN "weeks_till_next_earnings" TO "next_earnings_date_epoch"`
        );
    }
}
