import { MigrationInterface, QueryRunner } from "typeorm";

export class SchemaUpdate1771596976745 implements MigrationInterface {
    name = 'SchemaUpdate1771596976745'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "companies" ADD "visible" boolean NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "companies" DROP COLUMN "visible"`);
    }

}
