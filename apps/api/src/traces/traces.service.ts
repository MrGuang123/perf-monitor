import { Injectable } from "@nestjs/common";
import { ClickHouseService } from "../database/clickhouse.service";

@Injectable()
export class TracesService {
  constructor(
    private readonly clickHouseService: ClickHouseService
  ) {}

  async getRecent(limit: number) {
    const q = `
      SELECT trace_id, any(project) as project, min(start_ts) as start_ts, max(end_ts) as end_ts, sum(duration_ms) as duration_ms
      FROM monitoring.spans
      GROUP BY trace_id
      ORDER BY end_ts DESC
      LIMIT {limit:UInt32}
    `;
    const rs = await this.clickHouseService.query({
      query: q,
      format: "JSONEachRow",
      query_params: { limit },
    });
    return rs.json();
  }

  async getById(traceId: string) {
    const q = `
      SELECT project, trace_id, span_id, parent_span_id, name, start_ts, end_ts, duration_ms, attributes
      FROM monitoring.spans
      WHERE trace_id = {trace_id:String}
      ORDER BY start_ts ASC
    `;
    const rs = await this.clickHouseService.query({
      query: q,
      format: "JSONEachRow",
      query_params: { trace_id: traceId },
    });
    return rs.json();
  }

  async getStructured(traceId: string) {
    const q = `
      SELECT project, trace_id, span_id, parent_span_id, name, toUnixTimestamp64Milli(start_ts) as start_ms,
             toUnixTimestamp64Milli(end_ts) as end_ms, duration_ms, attributes
      FROM monitoring.spans
      WHERE trace_id = {trace_id:String}
      ORDER BY start_ts ASC
    `;
    const rs = await this.clickHouseService.query({
      query: q,
      format: "JSONEachRow",
      query_params: { trace_id: traceId },
    });
    const spans: any = await rs.json();

    if (!spans.length) {
      return { items: [] };
    }

    const minStart = Math.min(
      ...spans.map((s: any) => Number(s.start_ms))
    );
    const normalized = spans.map((s: any) => ({
      ...s,
      start_rel_ms: Number(s.start_ms) - minStart,
      duration_ms: Number(s.duration_ms),
      end_ms: Number(s.end_ms),
    }));

    // Build index by id
    const byId: Record<string, any> = {};
    normalized.forEach(
      (s: any) => (byId[s.span_id] = { ...s, children: [] })
    );

    const roots: any[] = [];
    normalized.forEach((s: any) => {
      if (s.parent_span_id && byId[s.parent_span_id]) {
        byId[s.parent_span_id].children.push(
          byId[s.span_id]
        );
      } else {
        roots.push(byId[s.span_id]);
      }
    });

    return {
      start_ms: minStart,
      items: normalized,
      tree: roots,
    };
  }
}
