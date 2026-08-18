import { MigrationInterface, QueryRunner } from "typeorm";

export class QuizAttemptUpdate1772362694468 implements MigrationInterface {
    name = 'QuizAttemptUpdate1772362694468'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "company_member" ADD "averageScore" double precision NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "users" ADD "overallScore" double precision NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "quiz_attempt" DROP COLUMN "score"`);
        await queryRunner.query(`ALTER TABLE "quiz_attempt" ADD "score" double precision NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "quiz_attempt" DROP COLUMN "score"`);
        await queryRunner.query(`ALTER TABLE "quiz_attempt" ADD "score" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "overallScore"`);
        await queryRunner.query(`ALTER TABLE "company_member" DROP COLUMN "averageScore"`);
    }

}
