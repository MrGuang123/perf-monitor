import { Controller, Post, Body } from "@nestjs/common";
import { EnvelopeService } from "./envelope.service";
import type { Envelope } from "@monitoring/protocol";

@Controller()
export class EnvelopeController {
  constructor(
    private readonly envelopeService: EnvelopeService
  ) {}

  @Post("envelope")
  async ingest(@Body() envelope: Envelope) {
    return this.envelopeService.processEnvelope(envelope);
  }
}
