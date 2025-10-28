import "reflect-metadata";
import { DataSource } from "typeorm";
import { RawEvent } from "./entities/RawEvent.entity";
import { Issue } from "./entities/Issue.entity";
import { ProcessorState } from "./entities/ProcessorState.entity";

export const AppDataSource = new DataSource({
  type: "postgres",
  url:
    process.env.POSTGRES_URL ||
    "postgres://monitoring:monitoring@localhost:5432/monitoring",
  synchronize: false,
  logging: process.env.NODE_ENV !== "production",
  entities: [RawEvent, Issue, ProcessorState],
  migrations: ["src/migrations/*.ts"],
  subscribers: [],
});
