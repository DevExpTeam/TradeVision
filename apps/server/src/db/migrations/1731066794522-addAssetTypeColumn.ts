import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAssetTypeColumn1731066794522 implements MigrationInterface {
    name = 'AddAssetTypeColumn1731066794522';

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Step 1: Add the 'assetType' column as nullable initially
        await queryRunner.query(`
                  ALTER TABLE "trade"
                  ADD COLUMN "assetType" integer
              `);

        // Step 2: Update 'assetType' based on related 'execution' records
        await queryRunner.query(`
                  UPDATE "trade" t
                  SET "assetType" = CASE
                      WHEN EXISTS (
                          SELECT 1
                          FROM "execution" e
                          WHERE e."parentTradeId" = t."id" AND e."optionSymbol" IS NOT NULL
                      )
                      THEN 1
                      ELSE 0
                  END
              `);

        // Step 3: Alter the 'assetType' column to be NOT NULL
        await queryRunner.query(`
                  ALTER TABLE "trade"
                  ALTER COLUMN "assetType" SET NOT NULL
              `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "trade" DROP COLUMN "assetType"`);
    }
}
