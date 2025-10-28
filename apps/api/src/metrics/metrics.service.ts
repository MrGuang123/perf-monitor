import { Injectable } from "@nestjs/common";
import { ClickHouseService } from "../database/clickhouse.service";

@Injectable()
export class MetricsService {
  constructor(
    private readonly clickHouseService: ClickHouseService
  ) {}

  async getSummary(
    name: string,
    project: string,
    window: string
  ) {
    const q = `
      SELECT
        quantile(0.50)(value) AS p50,
        quantile(0.95)(value) AS p95,
        quantile(0.99)(value) AS p99,
        count() AS cnt
      FROM monitoring.metrics
      WHERE name = {name:String}
        AND project = {project:String}
        AND ts >= now() - INTERVAL {window:String}
    `;

    const rs = await this.clickHouseService.query({
      query: q,
      format: "JSONEachRow",
      query_params: { name, project, window },
    });

    const arr: any = await rs.json();
    return arr[0] || { p50: 0, p95: 0, p99: 0, cnt: 0 };
  }
}
