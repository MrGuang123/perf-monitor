import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Issue } from "@monitoring/entities";

@Injectable()
export class IssuesService {
  constructor(
    @InjectRepository(Issue)
    private issuesRepository: Repository<Issue>
  ) {}

  async findAll(): Promise<Issue[]> {
    return this.issuesRepository.find({
      order: { lastSeen: "DESC" },
      take: 50,
    });
  }
}
