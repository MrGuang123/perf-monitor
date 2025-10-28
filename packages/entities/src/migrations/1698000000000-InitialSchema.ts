import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1698000000000
  implements MigrationInterface
{
  name = "InitialSchema1698000000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create raw_events table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS raw_events (
        id BIGSERIAL PRIMARY KEY,
        received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        project TEXT NOT NULL,
        payload JSONB NOT NULL
      )
    `);

    // Create issues table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS issues (
        id BIGSERIAL PRIMARY KEY,
        project TEXT NOT NULL,
        fingerprint TEXT NOT NULL,
        title TEXT NOT NULL,
        level TEXT NOT NULL,
        first_seen TIMESTAMPTZ NOT NULL,
        last_seen TIMESTAMPTZ NOT NULL,
        event_count BIGINT NOT NULL DEFAULT 0
      )
    `);

    // Create unique index on issues
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS issues_unique ON issues(project, fingerprint)
    `);

    // Create processor_state table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS processor_state (
        k TEXT PRIMARY KEY,
        v TEXT NOT NULL
      )
    `);
  }

  public async down(
    queryRunner: QueryRunner
  ): Promise<void> {
    await queryRunner.query(
      `DROP TABLE IF EXISTS processor_state`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS issues_unique`
    );
    await queryRunner.query(`DROP TABLE IF EXISTS issues`);
    await queryRunner.query(
      `DROP TABLE IF EXISTS raw_events`
    );
  }
}
