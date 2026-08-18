import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdatedUsers1773620570426 implements MigrationInterface {
    name = 'UpdatedUsers1773620570426'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "lastAttemptDate" TIMESTAMP`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "lastAttemptDate"`);
    }

}
