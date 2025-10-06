import { MigrationInterface, QueryRunner } from 'typeorm';

export class RecentPopular1718724966818 implements MigrationInterface {
    name = 'RecentPopular1718724966818';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE TABLE "popular_ticker" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "date" character varying NOT NULL, "ticker" character varying NOT NULL, "count" integer NOT NULL, "screenerSymbol" character varying, CONSTRAINT "PK_bacba519f6db5b55640b50e4211" PRIMARY KEY ("date", "ticker"))`
        );
        await queryRunner.query(
            `CREATE TABLE "recent_ticker" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "user_id" character varying NOT NULL, "ticker" character varying NOT NULL, "last_active" integer NOT NULL, "screenerSymbol" character varying, CONSTRAINT "PK_d2e590a617b9643aa51d0ede52b" PRIMARY KEY ("user_id", "ticker"))`
        );
        await queryRunner.query(`CREATE INDEX "IDX_4d2ca4fecef3068e498f333ab8" ON "recent_ticker" ("last_active") `);
        await queryRunner.query(
            `ALTER TABLE "popular_ticker" ADD CONSTRAINT "FK_0bfd84ae8ce6f51d6fb31100c3e" FOREIGN KEY ("screenerSymbol") REFERENCES "screener"("symbol") ON DELETE NO ACTION ON UPDATE NO ACTION`
        );
        await queryRunner.query(
            `ALTER TABLE "recent_ticker" ADD CONSTRAINT "FK_57160c09e38c5e7ec2f3c47e870" FOREIGN KEY ("screenerSymbol") REFERENCES "screener"("symbol") ON DELETE NO ACTION ON UPDATE NO ACTION`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "recent_ticker" DROP CONSTRAINT "FK_57160c09e38c5e7ec2f3c47e870"`);
        await queryRunner.query(`ALTER TABLE "popular_ticker" DROP CONSTRAINT "FK_0bfd84ae8ce6f51d6fb31100c3e"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_4d2ca4fecef3068e498f333ab8"`);
        await queryRunner.query(`DROP TABLE "recent_ticker"`);
        await queryRunner.query(`DROP TABLE "popular_ticker"`);
    }
}
