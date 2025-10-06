import { MigrationInterface, QueryRunner } from 'typeorm';

export class dropOptionsTable1670362981466 implements MigrationInterface {
    name = 'dropOptionsTable1670362981466';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "option"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE TABLE IF NOT EXISTS "option" ("id" SERIAL NOT NULL, "ticker" character varying NOT NULL, "expiration_date_epoch" integer NOT NULL, "strike_price" integer NOT NULL, "option_type" character varying NOT NULL, "open_interest" integer NOT NULL, "volume" integer NOT NULL, "implied_volatility" double precision NOT NULL, "last_price" double precision NOT NULL, "bid" double precision NOT NULL, "ask" double precision NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_9c0e9b0e9b0e9b0e9b0e9b0e9b0" PRIMARY KEY ("id"))"`
        );
    }
}
