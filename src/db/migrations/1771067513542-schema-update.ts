import { MigrationInterface, QueryRunner } from "typeorm";

export class SchemaUpdate1771067513542 implements MigrationInterface {
    name = 'SchemaUpdate1771067513542'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "name" DROP NOT NULL, ALTER COLUMN "password" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "users"`);
    }

}
