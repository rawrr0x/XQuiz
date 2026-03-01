import { MigrationInterface, QueryRunner } from "typeorm";

export class AnswersCountUpdate1772399548224 implements MigrationInterface {
    name = 'AnswersCountUpdate1772399548224'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "company_member" ALTER COLUMN "answersAmount" SET DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "company_member" ALTER COLUMN "rightAnswersAmount" SET DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "answersAmount" SET DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "rightAnswersAmount" SET DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "attemptsAmount" SET DEFAULT '0'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "attemptsAmount" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "rightAnswersAmount" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "answersAmount" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "company_member" ALTER COLUMN "rightAnswersAmount" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "company_member" ALTER COLUMN "answersAmount" DROP DEFAULT`);
    }

}
