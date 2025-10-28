import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from "typeorm";

@Entity("raw_events")
export class RawEvent {
  @PrimaryGeneratedColumn("increment", { type: "bigint" })
  id: string;

  @CreateDateColumn({
    name: "received_at",
    type: "timestamptz",
  })
  receivedAt: Date;

  @Column("text")
  project: string;

  @Column("jsonb")
  payload: any;
}
