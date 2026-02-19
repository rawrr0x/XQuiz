import { MigrationInterface, QueryRunner } from "typeorm";

export class SchemaUpdate1770673205864 implements MigrationInterface {
    name = 'SchemaUpdate1770673205864'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "refreshToken"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "refreshToken" character varying NOT NULL`);
    }

}
