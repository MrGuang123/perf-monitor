import { Entity, Column, PrimaryColumn } from "typeorm";

@Entity("processor_state")
export class ProcessorState {
  @PrimaryColumn("text")
  k: string;

  @Column("text")
  v: string;
}
