import { Injectable } from "@nestjs/common";
import * as path from "node:path";
import * as fs from "node:fs/promises";

@Injectable()
export class SourcemapStorage {
  private readonly dataDir: string;

  constructor() {
    this.dataDir =
      process.env.SOURCEMAP_DIR ||
      path.join(process.cwd(), "data", "sourcemaps");
  }

  async save(
    project: string,
    release: string,
    filename: string,
    buffer: Buffer
  ): Promise<void> {
    const dir = path.join(this.dataDir, project, release);
    await fs.mkdir(dir, { recursive: true });
    const filePath = path.join(dir, filename);
    await fs.writeFile(filePath, buffer);
  }
}
