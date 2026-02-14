import { MigrationInterface, QueryRunner } from "typeorm";

export class SchemaUpdate1771004133877 implements MigrationInterface {
    name = 'SchemaUpdate1771004133877'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "password" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "password" SET NOT NULL`);
    }

}
