import { MigrationInterface, QueryRunner } from "typeorm";

export class NewsSummary1741295309801 implements MigrationInterface {
    name = 'NewsSummary1741295309801'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "news_summary" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "symbol" character varying NOT NULL, "last_updated" double precision NOT NULL, "content" text NOT NULL, CONSTRAINT "PK_5298031fe677c9ff31b01499972" PRIMARY KEY ("symbol", "last_updated"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "news_summary"`);
    }
}
