import { Injectable, OnModuleInit } from "@nestjs/common";
import {
  createClient,
  ClickHouseClient,
} from "@clickhouse/client";
import { logger } from "@monitoring/utils";

@Injectable()
export class ClickHouseService implements OnModuleInit {
  private client: ClickHouseClient;

  constructor() {
    const url =
      process.env.CLICKHOUSE_URL || "http://localhost:8123";
    this.client = createClient({ host: url });
  }

  async onModuleInit() {
    await this.ensureSchema();
  }

  async ensureSchema() {
    await this.client.exec({
      query: `CREATE DATABASE IF NOT EXISTS monitoring`,
    });
    await this.client.exec({
      query: `CREATE TABLE IF NOT EXISTS monitoring.metrics (
        project String,
        ts DateTime64(3, 'UTC'),
        type String,
        name String,
        value Float64,
        unit String,
        tags Map(String, String)
      ) ENGINE = MergeTree
      ORDER BY (name, ts)`,
    });
    await this.client.exec({
      query: `CREATE TABLE IF NOT EXISTS monitoring.spans (
        project String,
        trace_id String,
        span_id String,
        parent_span_id String,
        name String,
        start_ts DateTime64(3, 'UTC'),
        end_ts DateTime64(3, 'UTC'),
        duration_ms Float64,
        attributes String
      ) ENGINE = MergeTree
      ORDER BY (trace_id, start_ts)`,
    });
    logger.info("ClickHouse schema ensured");
  }

  async insertSpans(spans: any[]) {
    if (!spans || spans.length === 0) return;
    const rows = spans.map((s) => ({
      project: s.project || "default",
      trace_id: s.trace_id,
      span_id: s.span_id,
      parent_span_id: s.parent_span_id || "",
      name: s.name,
      start_ts: new Date(
        Math.floor(s.start_ts || 0)
      ).toISOString(),
      end_ts: new Date(
        Math.floor(s.end_ts || 0)
      ).toISOString(),
      duration_ms: Math.max(
        0,
        (s.end_ts || 0) - (s.start_ts || 0)
      ),
      attributes: JSON.stringify(s.attributes || {}),
    }));
    await this.client.insert({
      table: "monitoring.spans",
      values: rows,
      format: "JSONEachRow",
    });
  }

  async insertMetrics(metrics: any[]) {
    if (!metrics || metrics.length === 0) return;
    const rows = metrics.map((m) => ({
      project: m.project || "default",
      ts: new Date(
        Number(m.timestamp || Date.now())
      ).toISOString(),
      type: String(m.type || "custom"),
      name: String(m.name),
      value: Number(m.value || 0),
      unit: String(m.unit || ""),
      tags: m.tags || {},
    }));
    await this.client.insert({
      table: "monitoring.metrics",
      values: rows,
      format: "JSONEachRow",
    });
  }
}
