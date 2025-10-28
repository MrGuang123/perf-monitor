import {
  Controller,
  Get,
  Query,
  BadRequestException,
} from "@nestjs/common";
import { MetricsService } from "./metrics.service";

@Controller("metrics")
export class MetricsController {
  constructor(
    private readonly metricsService: MetricsService
  ) {}

  @Get("summary")
  async getSummary(
    @Query("name") name: string,
    @Query("project") project?: string,
    @Query("window") window?: string
  ) {
    if (!name) {
      throw new BadRequestException("name is required");
    }

    return this.metricsService.getSummary(
      name,
      project || "default",
      window || "15m"
    );
  }
}
