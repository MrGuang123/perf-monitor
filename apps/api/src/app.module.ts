import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import {
  RawEvent,
  Issue,
  ProcessorState,
} from "@monitoring/entities";
import { DatabaseModule } from "./database/database.module";
import { IssuesModule } from "./issues/issues.module";
import { TracesModule } from "./traces/traces.module";
import { MetricsModule } from "./metrics/metrics.module";
import { HealthController } from "./health.controller";

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: "postgres",
      url:
        process.env.POSTGRES_URL ||
        "postgres://monitoring:monitoring@localhost:5432/monitoring",
      entities: [RawEvent, Issue, ProcessorState],
      synchronize: false,
      logging: process.env.NODE_ENV !== "production",
    }),
    DatabaseModule,
    IssuesModule,
    TracesModule,
    MetricsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
