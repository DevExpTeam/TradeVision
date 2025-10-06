import { MigrationInterface, QueryRunner } from 'typeorm';

export class fk1679374445231 implements MigrationInterface {
    name = 'fk1679374445231';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "ticket_engagement" ADD CONSTRAINT "FK_cf6c505506be3f7acb364d126a6" FOREIGN KEY ("ticketId") REFERENCES "ticket"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "ticket_engagement" DROP CONSTRAINT "FK_cf6c505506be3f7acb364d126a6"`);
    }
}
