import {
  Controller,
  Post,
  Param,
  Query,
  UploadedFiles,
  UseInterceptors,
} from "@nestjs/common";
import { FilesInterceptor } from "@nestjs/platform-express";
import { SourcemapStorage } from "./sourcemap.storage";

@Controller("releases")
export class SourcemapController {
  constructor(
    private readonly sourcemapStorage: SourcemapStorage
  ) {}

  @Post(":release/sourcemaps")
  @UseInterceptors(FilesInterceptor("file"))
  async upload(
    @Param("release") release: string,
    @Query("project") project: string = "default",
    @UploadedFiles() files: Express.Multer.File[]
  ) {
    const saved: string[] = [];

    for (const file of files || []) {
      await this.sourcemapStorage.save(
        project,
        release,
        file.originalname,
        file.buffer
      );
      saved.push(file.originalname);
    }

    return { ok: true, saved };
  }
}
