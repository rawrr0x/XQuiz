import { MigrationInterface, QueryRunner } from "typeorm";

export class SchemaUpdate1771509220690 implements MigrationInterface {
    name = 'SchemaUpdate1771509220690'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."request_status_enum" AS ENUM('PENDING', 'ACCEPTED', 'DECLINED', 'CANCELLED')`);
        await queryRunner.query(`CREATE TABLE "request" ("id" SERIAL NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "description" character varying NOT NULL, "status" "public"."request_status_enum" NOT NULL DEFAULT 'PENDING', "userId" integer NOT NULL, "companyId" integer NOT NULL, CONSTRAINT "PK_167d324701e6867f189aed52e18" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."invite_status_enum" AS ENUM('PENDING', 'ACCEPTED', 'DECLINED', 'CANCELLED')`);
        await queryRunner.query(`CREATE TABLE "invite" ("id" SERIAL NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "description" character varying NOT NULL, "status" "public"."invite_status_enum" NOT NULL DEFAULT 'PENDING', "userId" integer NOT NULL, "companyId" integer NOT NULL, CONSTRAINT "PK_fc9fa190e5a3c5d80604a4f63e1" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "companies_members_users" ("companiesId" integer NOT NULL, "usersId" integer NOT NULL, CONSTRAINT "PK_aeb6f7ef3ef0b0d725128276e6f" PRIMARY KEY ("companiesId", "usersId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_db887b0af813a8b1ec90efd78c" ON "companies_members_users" ("companiesId") `);
        await queryRunner.query(`CREATE INDEX "IDX_3b9d92c57aa00cba2b1c7d0670" ON "companies_members_users" ("usersId") `);
        await queryRunner.query(`ALTER TABLE "request" ADD CONSTRAINT "FK_38554ade327a061ba620eee948b" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "request" ADD CONSTRAINT "FK_a3f4e1de561216f322b16127fe9" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "invite" ADD CONSTRAINT "FK_91bfeec7a9574f458e5b592472d" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "invite" ADD CONSTRAINT "FK_6bafc98d602509c6ddca7933037" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "companies_members_users" ADD CONSTRAINT "FK_db887b0af813a8b1ec90efd78c0" FOREIGN KEY ("companiesId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "companies_members_users" ADD CONSTRAINT "FK_3b9d92c57aa00cba2b1c7d06704" FOREIGN KEY ("usersId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "companies_members_users" DROP CONSTRAINT "FK_3b9d92c57aa00cba2b1c7d06704"`);
        await queryRunner.query(`ALTER TABLE "companies_members_users" DROP CONSTRAINT "FK_db887b0af813a8b1ec90efd78c0"`);
        await queryRunner.query(`ALTER TABLE "invite" DROP CONSTRAINT "FK_6bafc98d602509c6ddca7933037"`);
        await queryRunner.query(`ALTER TABLE "invite" DROP CONSTRAINT "FK_91bfeec7a9574f458e5b592472d"`);
        await queryRunner.query(`ALTER TABLE "request" DROP CONSTRAINT "FK_a3f4e1de561216f322b16127fe9"`);
        await queryRunner.query(`ALTER TABLE "request" DROP CONSTRAINT "FK_38554ade327a061ba620eee948b"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_3b9d92c57aa00cba2b1c7d0670"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_db887b0af813a8b1ec90efd78c"`);
        await queryRunner.query(`DROP TABLE "companies_members_users"`);
        await queryRunner.query(`DROP TABLE "invite"`);
        await queryRunner.query(`DROP TYPE "public"."invite_status_enum"`);
        await queryRunner.query(`DROP TABLE "request"`);
        await queryRunner.query(`DROP TYPE "public"."request_status_enum"`);
    }

}
