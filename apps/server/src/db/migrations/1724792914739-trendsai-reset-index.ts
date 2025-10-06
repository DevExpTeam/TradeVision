import { MigrationInterface, QueryRunner } from "typeorm";

export class TrendsaiResetIndex1724792914739 implements MigrationInterface {
    name = 'TrendsaiResetIndex1724792914739'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_7503c10db90fe03cc44d59da8f"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_3862fc60859165dbed1f3a69d0"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_6481e95e1702878498ca709f62"`);
        const result = await queryRunner.query(`
            SELECT conname 
            FROM pg_constraint 
            WHERE conrelid = 'trends_ai'::regclass 
            AND contype = 'p';
        `);
        const pkConstraintName = result[0]?.conname;
        if (pkConstraintName) {
            await queryRunner.query(`ALTER TABLE "public"."trends_ai" DROP CONSTRAINT "${pkConstraintName}"`);
            await queryRunner.query(`
                ALTER TABLE "public"."trends_ai"
                ADD CONSTRAINT "${pkConstraintName}" PRIMARY KEY ("symbol", "version");
            `);
        }
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE INDEX "IDX_3862fc60859165dbed1f3a69d0" ON "trends_ai" ("symbol") `);
        await queryRunner.query(`CREATE INDEX "IDX_7503c10db90fe03cc44d59da8f" ON "trends_ai" ("version") `);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_6481e95e1702878498ca709f62" ON "trends_ai" ("symbol", "version") `);
    }
}
