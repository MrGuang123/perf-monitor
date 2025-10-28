import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database/database.module";
import { TracesController } from "./traces.controller";
import { TracesService } from "./traces.service";

@Module({
  imports: [DatabaseModule],
  controllers: [TracesController],
  providers: [TracesService],
})
export class TracesModule {}
