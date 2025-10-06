import { MigrationInterface, QueryRunner } from "typeorm";

export class TradeExecutionDailyPNL1728296480531 implements MigrationInterface {
    name = 'TradeExecutionDailyPNL1728296480531'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "trade" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "ts" integer NOT NULL, "isOpen" boolean NOT NULL, "symbol" character varying, "volume" integer, "ownerId" uuid, CONSTRAINT "PK_d4097908741dc408f8274ebdc53" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "execution" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "ts" bigint NOT NULL, "symbol" character varying, "quantity" integer NOT NULL, "price" real NOT NULL, "commission" real NOT NULL, "optionSymbol" character varying, "parentTradeId" uuid, CONSTRAINT "PK_cc6684fedf29ec4c86db8448a2b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "dailypnl" ("createdAt" integer, "updatedAt" integer DEFAULT '0', "ts" integer NOT NULL, "pnl" real NOT NULL, "isOption" boolean NOT NULL, "ownerId" uuid, CONSTRAINT "PK_fbd76541c04959dfeb05bc29b5f" PRIMARY KEY ("ts", "pnl", "isOption"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_87cf01633a9cbd2526292e42eb" ON "dailypnl" ("ts", "isOption") `);
        await queryRunner.query(`DROP INDEX "public"."IDX_6cb5f12b0ffa964b9d783113e4"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "email_sata_opted_in"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "email_sata_opted_in" character varying NOT NULL DEFAULT 'a0'`);
        await queryRunner.query(`CREATE INDEX "IDX_6cb5f12b0ffa964b9d783113e4" ON "users" ("email_sata_opted_in") `);
        await queryRunner.query(`ALTER TABLE "trade" ADD CONSTRAINT "FK_bfd0502fff7a7af1a0cb4e84b80" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "execution" ADD CONSTRAINT "FK_5721038146685d1fab6d0d4a93d" FOREIGN KEY ("parentTradeId") REFERENCES "trade"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "dailypnl" ADD CONSTRAINT "FK_baae3d7b1ba0dc2f55f5984c876" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "dailypnl" DROP CONSTRAINT "FK_baae3d7b1ba0dc2f55f5984c876"`);
        await queryRunner.query(`ALTER TABLE "execution" DROP CONSTRAINT "FK_5721038146685d1fab6d0d4a93d"`);
        await queryRunner.query(`ALTER TABLE "trade" DROP CONSTRAINT "FK_bfd0502fff7a7af1a0cb4e84b80"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_6cb5f12b0ffa964b9d783113e4"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "email_sata_opted_in"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "email_sata_opted_in" boolean NOT NULL DEFAULT true`);
        await queryRunner.query(`CREATE INDEX "IDX_6cb5f12b0ffa964b9d783113e4" ON "users" ("email_sata_opted_in") `);
        await queryRunner.query(`DROP INDEX "public"."IDX_87cf01633a9cbd2526292e42eb"`);
        await queryRunner.query(`DROP TABLE "dailypnl"`);
        await queryRunner.query(`DROP TABLE "execution"`);
        await queryRunner.query(`DROP TABLE "trade"`);
    }

}
