import { MigrationInterface, QueryRunner } from "typeorm";

export class OwnerIdColumnDailyPNLTrades1737492036498 implements MigrationInterface {
    name = 'OwnerIdColumnDailyPNLTrades1737492036498'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "dailypnl" DROP CONSTRAINT "FK_baae3d7b1ba0dc2f55f5984c876"`);
        await queryRunner.query(`ALTER TABLE "dailypnl" ALTER COLUMN "ownerId" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "trade" DROP CONSTRAINT "FK_bfd0502fff7a7af1a0cb4e84b80"`);
        await queryRunner.query(`ALTER TABLE "trade" ALTER COLUMN "ownerId" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "dailypnl" ADD CONSTRAINT "FK_baae3d7b1ba0dc2f55f5984c876" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "trade" ADD CONSTRAINT "FK_bfd0502fff7a7af1a0cb4e84b80" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "trade" DROP CONSTRAINT "FK_bfd0502fff7a7af1a0cb4e84b80"`);
        await queryRunner.query(`ALTER TABLE "dailypnl" DROP CONSTRAINT "FK_baae3d7b1ba0dc2f55f5984c876"`);
        await queryRunner.query(`ALTER TABLE "trade" ALTER COLUMN "ownerId" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "trade" ADD CONSTRAINT "FK_bfd0502fff7a7af1a0cb4e84b80" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "dailypnl" ALTER COLUMN "ownerId" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "dailypnl" ADD CONSTRAINT "FK_baae3d7b1ba0dc2f55f5984c876" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
