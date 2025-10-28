import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { RawEvent } from "@monitoring/entities";
import { ClickHouseService } from "../database/clickhouse.service";
import { logger } from "@monitoring/utils";
import type { Envelope } from "@monitoring/protocol";

@Injectable()
export class EnvelopeService {
  constructor(
    @InjectRepository(RawEvent)
    private rawEventRepository: Repository<RawEvent>,
    private clickHouseService: ClickHouseService
  ) {}

  async processEnvelope(envelope: Envelope) {
    const events = envelope?.events ?? [];

    // Save events to PostgreSQL
    for (const e of events) {
      const rawEvent = this.rawEventRepository.create({
        project: e.project || "default",
        payload: e,
      });
      await this.rawEventRepository.save(rawEvent);
    }

    // Save spans to ClickHouse
    const spansArr = envelope?.spans ?? [];
    if (spansArr.length) {
      await this.clickHouseService.insertSpans(
        spansArr as any[]
      );
    }

    // Save metrics to ClickHouse
    const metricsArr = (envelope as any)?.metrics ?? [];
    if (metricsArr.length) {
      await this.clickHouseService.insertMetrics(
        metricsArr as any[]
      );
    }

    const spans = spansArr.length;
    const metrics = metricsArr.length;

    logger.info(
      `ingest envelope: events=${events.length} spans=${spans} metrics=${metrics}`
    );

    return {
      accepted: true,
      events: events.length,
      spans,
      metrics,
    };
  }
}
