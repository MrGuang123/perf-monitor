import { Injectable } from "@nestjs/common";
import {
  createClient,
  ClickHouseClient,
} from "@clickhouse/client";

@Injectable()
export class ClickHouseService {
  private client: ClickHouseClient;

  constructor() {
    this.client = createClient({
      host:
        process.env.CLICKHOUSE_URL ||
        "http://localhost:8123",
    });
  }

  getClient(): ClickHouseClient {
    return this.client;
  }

  async query(options: any) {
    return this.client.query(options);
  }
}
