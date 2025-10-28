import "reflect-metadata";
import { DataSource, Repository, MoreThan } from "typeorm";
import {
  RawEvent,
  Issue,
  ProcessorState,
} from "@monitoring/entities";
import { logger } from "@monitoring/utils";
import {
  fingerprintFromEvent,
  titleFromEvent,
} from "@monitoring/fingerprint";
import type { EventPayload } from "@monitoring/protocol";
import path from "node:path";
import fs from "node:fs/promises";
import { SourceMapConsumer } from "source-map";

const SM_ROOT =
  process.env.SOURCEMAP_DIR ||
  path.join(
    process.cwd(),
    "..",
    "..",
    "apps",
    "ingest",
    "data",
    "sourcemaps"
  );

// Initialize DataSource
const AppDataSource = new DataSource({
  type: "postgres",
  url:
    process.env.POSTGRES_URL ||
    "postgres://monitoring:monitoring@localhost:5432/monitoring",
  entities: [RawEvent, Issue, ProcessorState],
  synchronize: false,
  logging: process.env.NODE_ENV !== "production",
});

let rawEventRepository: Repository<RawEvent>;
let issueRepository: Repository<Issue>;
let processorStateRepository: Repository<ProcessorState>;

async function getOffset(): Promise<number> {
  const state = await processorStateRepository.findOne({
    where: { k: "raw_events_offset" },
  });
  return state ? Number(state.v) : 0;
}

async function setOffset(id: string) {
  await processorStateRepository.save({
    k: "raw_events_offset",
    v: id,
  });
}

function parseFrame(raw: any) {
  const line = String(raw.filename || "");
  const m = line.match(/([^\s\)\(]+):(\d+):(\d+)/);
  const obj: any = {
    filename: raw.filename || "",
    lineno: raw.lineno,
    colno: raw.colno,
    function: raw.function,
  };
  if (m) {
    obj.filename = m[1];
    obj.lineno = Number(m[2]);
    obj.colno = Number(m[3]);
  }
  return obj;
}

async function resolveWithSourceMap(
  project: string,
  release: string | undefined,
  frames: any[]
) {
  if (!release) return frames;
  const out: any[] = [];
  for (const f of frames) {
    const pf = parseFrame(f);
    const base = path.basename(pf.filename || "");
    const mapPath = path.join(
      SM_ROOT,
      project,
      release,
      base + ".map"
    );
    try {
      const buf = await fs.readFile(mapPath);
      const smc = await new SourceMapConsumer(
        JSON.parse(buf.toString("utf-8"))
      );
      if (pf.lineno && pf.colno) {
        const pos = smc.originalPositionFor({
          line: pf.lineno,
          column: pf.colno,
        });
        if (pos && pos.source) {
          out.push({
            filename: String(pos.source),
            lineno: pos.line || pf.lineno,
            colno: pos.column ?? pf.colno,
            function: pf.function,
          });
          continue;
        }
      }
      out.push(pf);
    } catch {
      out.push(pf);
    }
  }
  return out;
}

async function processBatch() {
  const last = await getOffset();
  const events = await rawEventRepository.find({
    where: { id: MoreThan(last) },
    order: { id: "ASC" },
    take: 100,
  });

  if (events.length === 0) return false;

  for (const row of events) {
    const evt = row.payload as EventPayload;

    // Resolve stacktrace with sourcemap
    if (evt.exception?.stacktrace) {
      evt.exception.stacktrace = await resolveWithSourceMap(
        evt.project || row.project,
        evt.release,
        evt.exception.stacktrace as any
      );
    }

    const fp = fingerprintFromEvent(evt);
    const title = titleFromEvent(evt);
    const level = evt.level || "error";
    const ts = new Date(evt.timestamp || Date.now());

    // Upsert issue
    const existingIssue = await issueRepository.findOne({
      where: { project: row.project, fingerprint: fp },
    });

    if (existingIssue) {
      existingIssue.lastSeen =
        existingIssue.lastSeen > ts
          ? existingIssue.lastSeen
          : ts;
      existingIssue.eventCount = String(
        Number(existingIssue.eventCount) + 1
      );
      await issueRepository.save(existingIssue);
    } else {
      await issueRepository.save({
        project: row.project,
        fingerprint: fp,
        title,
        level,
        firstSeen: ts,
        lastSeen: ts,
        eventCount: "1",
      });
    }

    await setOffset(row.id);
  }

  logger.info(`processed ${events.length} events`);
  return true;
}

async function main() {
  await AppDataSource.initialize();
  logger.info("DataSource initialized");

  // Initialize repositories
  rawEventRepository =
    AppDataSource.getRepository(RawEvent);
  issueRepository = AppDataSource.getRepository(Issue);
  processorStateRepository =
    AppDataSource.getRepository(ProcessorState);

  logger.info("processor started");

  while (true) {
    const any = await processBatch();
    await new Promise((r) =>
      setTimeout(r, any ? 100 : 1000)
    );
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
