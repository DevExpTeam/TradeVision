import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateDrawingsTable1715202683225 implements MigrationInterface {
    name = 'CreateDrawingsTable1715202683225';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE TABLE "drawings" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "drawings" text NOT NULL, "ownerId" uuid, "screenerSymbol" character varying, CONSTRAINT "PK_bb1d1d1ceb57a1868e1d39e02bf" PRIMARY KEY ("id"))`
        );
        await queryRunner.query(
            `ALTER TABLE "drawings" ADD CONSTRAINT "FK_f0c56be33eb10472eed1b9aa899" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
        );
        await queryRunner.query(
            `ALTER TABLE "drawings" ADD CONSTRAINT "FK_fd3dcbca9b6a077d5b2ebae95eb" FOREIGN KEY ("screenerSymbol") REFERENCES "screener"("symbol") ON DELETE NO ACTION ON UPDATE NO ACTION`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "drawings" DROP CONSTRAINT "FK_fd3dcbca9b6a077d5b2ebae95eb"`);
        await queryRunner.query(`ALTER TABLE "drawings" DROP CONSTRAINT "FK_f0c56be33eb10472eed1b9aa899"`);
        await queryRunner.query(`DROP TABLE "drawings"`);
    }
}
