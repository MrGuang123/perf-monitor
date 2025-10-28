import { Controller, Get } from "@nestjs/common";
import { IssuesService } from "./issues.service";

@Controller("issues")
export class IssuesController {
  constructor(
    private readonly issuesService: IssuesService
  ) {}

  @Get()
  async findAll() {
    const items = await this.issuesService.findAll();
    return { items, total: items.length };
  }
}
