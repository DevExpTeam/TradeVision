import { MigrationInterface, QueryRunner } from "typeorm";

export class IndexFirebaseId1737982865246 implements MigrationInterface {
    name = 'IndexFirebaseId1737982865246'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_22468a1f8e15721c1a02fb1127" ON "users" ("firebase_id") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_22468a1f8e15721c1a02fb1127"`);
    }
}
