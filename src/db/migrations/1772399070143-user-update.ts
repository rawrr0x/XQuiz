import { MigrationInterface, QueryRunner } from "typeorm";

export class UserUpdate1772399070143 implements MigrationInterface {
    name = 'UserUpdate1772399070143'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "quiz_attempt" ADD "answersCount" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "company_member" ADD "answersAmount" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "company_member" ADD "rightAnswersAmount" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "users" ADD "answersAmount" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "users" ADD "rightAnswersAmount" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "users" ADD "attemptsAmount" integer NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "attemptsAmount"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "rightAnswersAmount"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "answersAmount"`);
        await queryRunner.query(`ALTER TABLE "company_member" DROP COLUMN "rightAnswersAmount"`);
        await queryRunner.query(`ALTER TABLE "company_member" DROP COLUMN "answersAmount"`);
        await queryRunner.query(`ALTER TABLE "quiz_attempt" DROP COLUMN "answersCount"`);
    }

}
