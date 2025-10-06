import { MigrationInterface, QueryRunner } from "typeorm";

export class DropTradesWithCascade1737635326423 implements MigrationInterface {
    name = 'DropTradesWithCascade1737635326423'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "execution" DROP CONSTRAINT "FK_5721038146685d1fab6d0d4a93d"`);
        await queryRunner.query(`ALTER TABLE "execution" ADD CONSTRAINT "FK_5721038146685d1fab6d0d4a93d" FOREIGN KEY ("parentTradeId") REFERENCES "trade"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "execution" DROP CONSTRAINT "FK_5721038146685d1fab6d0d4a93d"`);
        await queryRunner.query(`ALTER TABLE "execution" ADD CONSTRAINT "FK_5721038146685d1fab6d0d4a93d" FOREIGN KEY ("parentTradeId") REFERENCES "trade"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
