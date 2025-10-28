import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { logger } from "@monitoring/utils";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const port = Number(process.env.INGEST_PORT || 4001);
  await app.listen(port);

  logger.info(`Ingest listening on :${port}`);
}

bootstrap();
