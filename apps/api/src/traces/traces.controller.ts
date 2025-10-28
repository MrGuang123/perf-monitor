import {
  Controller,
  Get,
  Param,
  Query,
} from "@nestjs/common";
import { TracesService } from "./traces.service";

@Controller("traces")
export class TracesController {
  constructor(
    private readonly tracesService: TracesService
  ) {}

  @Get("recent")
  async getRecent(@Query("limit") limit?: string) {
    const items = await this.tracesService.getRecent(
      Number(limit) || 20
    );
    return { items };
  }

  @Get(":trace_id")
  async getById(@Param("trace_id") traceId: string) {
    const items = await this.tracesService.getById(traceId);
    return { items };
  }

  @Get(":trace_id/structured")
  async getStructured(@Param("trace_id") traceId: string) {
    return this.tracesService.getStructured(traceId);
  }
}
