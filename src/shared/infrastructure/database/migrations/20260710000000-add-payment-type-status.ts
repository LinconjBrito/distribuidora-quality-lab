import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPaymentTypeStatus20260710000000 implements MigrationInterface {
  name = 'AddPaymentTypeStatus20260710000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE payment_types
      ADD COLUMN IF NOT EXISTS status varchar(20) NOT NULL DEFAULT 'active'
    `);

    await queryRunner.query(`
      UPDATE payment_types
      SET status = CASE WHEN active THEN 'active' ELSE 'inactive' END
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE payment_types
      DROP COLUMN IF EXISTS status
    `);
  }
}