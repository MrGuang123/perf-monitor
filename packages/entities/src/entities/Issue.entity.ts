import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  Index,
} from "typeorm";

@Entity("issues")
@Index(["project", "fingerprint"], { unique: true })
export class Issue {
  @PrimaryGeneratedColumn("increment", { type: "bigint" })
  id: string;

  @Column("text")
  project: string;

  @Column("text")
  fingerprint: string;

  @Column("text")
  title: string;

  @Column("text")
  level: string;

  @Column({ name: "first_seen", type: "timestamptz" })
  firstSeen: Date;

  @Column({ name: "last_seen", type: "timestamptz" })
  lastSeen: Date;

  @Column({
    name: "event_count",
    type: "bigint",
    default: 0,
  })
  eventCount: string;
}
