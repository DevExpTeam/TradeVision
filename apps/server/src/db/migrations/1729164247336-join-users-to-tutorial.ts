import { MigrationInterface, QueryRunner } from "typeorm";

export class JoinUsersToTutorial1729164247336 implements MigrationInterface {
    name = 'JoinUsersToTutorial1729164247336'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "join_users_to_tutorial" ("usersId" uuid NOT NULL, "tutorialsId" integer NOT NULL, CONSTRAINT "PK_c4fd513a6b52ab8ff3f0b7523f0" PRIMARY KEY ("usersId", "tutorialsId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_923436f4f53e334273c3560865" ON "join_users_to_tutorial" ("usersId") `);
        await queryRunner.query(`CREATE INDEX "IDX_8799a958fbac6e71a9d6201174" ON "join_users_to_tutorial" ("tutorialsId") `);
        await queryRunner.query(`ALTER TABLE "join_users_to_tutorial" ADD CONSTRAINT "FK_923436f4f53e334273c35608651" FOREIGN KEY ("usersId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "join_users_to_tutorial" ADD CONSTRAINT "FK_8799a958fbac6e71a9d62011748" FOREIGN KEY ("tutorialsId") REFERENCES "tutorials"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "join_users_to_tutorial" DROP CONSTRAINT "FK_8799a958fbac6e71a9d62011748"`);
        await queryRunner.query(`ALTER TABLE "join_users_to_tutorial" DROP CONSTRAINT "FK_923436f4f53e334273c35608651"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_8799a958fbac6e71a9d6201174"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_923436f4f53e334273c3560865"`);
        await queryRunner.query(`DROP TABLE "join_users_to_tutorial"`);
    }

}
