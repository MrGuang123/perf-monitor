import { Module } from "@nestjs/common";
import { SourcemapController } from "./sourcemap.controller";
import { SourcemapStorage } from "./sourcemap.storage";

@Module({
  controllers: [SourcemapController],
  providers: [SourcemapStorage],
})
export class SourcemapModule {}
