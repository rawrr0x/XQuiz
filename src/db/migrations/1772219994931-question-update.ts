import { MigrationInterface, QueryRunner } from "typeorm";

export class QuestionUpdate1772219994931 implements MigrationInterface {
    name = 'QuestionUpdate1772219994931'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "question" ADD "maxAnswersCount" integer NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "question" DROP COLUMN "maxAnswersCount"`);
    }

}
