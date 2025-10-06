import { MigrationInterface, QueryRunner } from "typeorm";

export class AddDailyPNLIdColumn1730744796930 implements MigrationInterface {
    name = 'AddDailyPNLIdColumn1730744796930'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_87cf01633a9cbd2526292e42eb"`);
        await queryRunner.query(`ALTER TABLE "dailypnl" ADD "id" uuid NOT NULL DEFAULT uuid_generate_v4()`);
        await queryRunner.query(`ALTER TABLE "dailypnl" DROP CONSTRAINT "PK_fbd76541c04959dfeb05bc29b5f"`);
        await queryRunner.query(`ALTER TABLE "dailypnl" ADD CONSTRAINT "PK_1daae776d88716e8d900687f7c5" PRIMARY KEY ("ts", "pnl", "isOption", "id")`);
        await queryRunner.query(`ALTER TABLE "dailypnl" DROP CONSTRAINT "PK_1daae776d88716e8d900687f7c5"`);
        await queryRunner.query(`ALTER TABLE "dailypnl" ADD CONSTRAINT "PK_6bf6a334d35f60e551b550dc8e5" PRIMARY KEY ("pnl", "isOption", "id")`);
        await queryRunner.query(`ALTER TABLE "dailypnl" DROP CONSTRAINT "PK_6bf6a334d35f60e551b550dc8e5"`);
        await queryRunner.query(`ALTER TABLE "dailypnl" ADD CONSTRAINT "PK_cbcc6ab1a4772154a0ebc104085" PRIMARY KEY ("isOption", "id")`);
        await queryRunner.query(`ALTER TABLE "dailypnl" DROP CONSTRAINT "PK_cbcc6ab1a4772154a0ebc104085"`);
        await queryRunner.query(`ALTER TABLE "dailypnl" ADD CONSTRAINT "PK_8a1338ab8264197b9eeb041080d" PRIMARY KEY ("id")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "dailypnl" DROP CONSTRAINT "PK_8a1338ab8264197b9eeb041080d"`);
        await queryRunner.query(`ALTER TABLE "dailypnl" ADD CONSTRAINT "PK_cbcc6ab1a4772154a0ebc104085" PRIMARY KEY ("isOption", "id")`);
        await queryRunner.query(`ALTER TABLE "dailypnl" DROP CONSTRAINT "PK_cbcc6ab1a4772154a0ebc104085"`);
        await queryRunner.query(`ALTER TABLE "dailypnl" ADD CONSTRAINT "PK_6bf6a334d35f60e551b550dc8e5" PRIMARY KEY ("pnl", "isOption", "id")`);
        await queryRunner.query(`ALTER TABLE "dailypnl" DROP CONSTRAINT "PK_6bf6a334d35f60e551b550dc8e5"`);
        await queryRunner.query(`ALTER TABLE "dailypnl" ADD CONSTRAINT "PK_1daae776d88716e8d900687f7c5" PRIMARY KEY ("ts", "pnl", "isOption", "id")`);
        await queryRunner.query(`ALTER TABLE "dailypnl" DROP CONSTRAINT "PK_1daae776d88716e8d900687f7c5"`);
        await queryRunner.query(`ALTER TABLE "dailypnl" ADD CONSTRAINT "PK_fbd76541c04959dfeb05bc29b5f" PRIMARY KEY ("ts", "pnl", "isOption")`);
        await queryRunner.query(`ALTER TABLE "dailypnl" DROP COLUMN "id"`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_87cf01633a9cbd2526292e42eb" ON "dailypnl" ("isOption", "ts") `);
    }

}
