import { MigrationInterface, QueryRunner } from "typeorm";

export class DrawingsUniqueIndex1737491310926 implements MigrationInterface {
    name = 'DrawingsUniqueIndex1737491310926'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "drawings" DROP CONSTRAINT "FK_f0c56be33eb10472eed1b9aa899"`);
        await queryRunner.query(`ALTER TABLE "drawings" DROP CONSTRAINT "FK_fd3dcbca9b6a077d5b2ebae95eb"`);
        await queryRunner.query(`ALTER TABLE "drawings" ALTER COLUMN "ownerId" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "drawings" ALTER COLUMN "screenerSymbol" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "drawings" ADD CONSTRAINT "UQ_811876659f4a79ffa6b775e30b7" UNIQUE ("ownerId", "screenerSymbol")`);
        await queryRunner.query(`ALTER TABLE "drawings" ADD CONSTRAINT "FK_f0c56be33eb10472eed1b9aa899" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "drawings" ADD CONSTRAINT "FK_fd3dcbca9b6a077d5b2ebae95eb" FOREIGN KEY ("screenerSymbol") REFERENCES "screener"("symbol") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "drawings" DROP CONSTRAINT "FK_fd3dcbca9b6a077d5b2ebae95eb"`);
        await queryRunner.query(`ALTER TABLE "drawings" DROP CONSTRAINT "FK_f0c56be33eb10472eed1b9aa899"`);
        await queryRunner.query(`ALTER TABLE "drawings" DROP CONSTRAINT "UQ_811876659f4a79ffa6b775e30b7"`);
        await queryRunner.query(`ALTER TABLE "drawings" ALTER COLUMN "screenerSymbol" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "drawings" ALTER COLUMN "ownerId" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "drawings" ADD CONSTRAINT "FK_fd3dcbca9b6a077d5b2ebae95eb" FOREIGN KEY ("screenerSymbol") REFERENCES "screener"("symbol") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "drawings" ADD CONSTRAINT "FK_f0c56be33eb10472eed1b9aa899" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }
}
