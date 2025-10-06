import { MigrationInterface, QueryRunner } from 'typeorm';

export class event1694305928562 implements MigrationInterface {
    name = 'event1694305928562';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS "event"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS "event"`);
        await queryRunner.query(`DROP TYPE IF EXISTS "public"."event_event_type_enum"`);
    }
}
