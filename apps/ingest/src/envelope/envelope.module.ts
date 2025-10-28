import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { RawEvent } from "@monitoring/entities";
import { DatabaseModule } from "../database/database.module";
import { EnvelopeController } from "./envelope.controller";
import { EnvelopeService } from "./envelope.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([RawEvent]),
    DatabaseModule,
  ],
  controllers: [EnvelopeController],
  providers: [EnvelopeService],
})
export class EnvelopeModule {}
