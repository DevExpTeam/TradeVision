import { MigrationInterface, QueryRunner } from 'typeorm';

export class ticketRelationFix1679358896961 implements MigrationInterface {
    name = 'ticketRelationFix1679358896961';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "ticket" DROP CONSTRAINT "FK_0e01a7c92f008418bad6bad5919"`);
        await queryRunner.query(`ALTER TABLE "ticket" DROP COLUMN "userId"`);
        await queryRunner.query(
            `ALTER TABLE "ticket_engagement" ADD CONSTRAINT "FK_f1d97a1b9b903b64b70608a810c" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "ticket_engagement" DROP CONSTRAINT "FK_f1d97a1b9b903b64b70608a810c"`);
        await queryRunner.query(`ALTER TABLE "ticket" ADD "userId" uuid NOT NULL`);
        await queryRunner.query(
            `ALTER TABLE "ticket" ADD CONSTRAINT "FK_0e01a7c92f008418bad6bad5919" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
        );
    }
}
