import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { logger } from "@monitoring/utils";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const port = Number(process.env.API_PORT || 4002);
  await app.listen(port);

  logger.info(`API listening on :${port}`);
}

bootstrap();
