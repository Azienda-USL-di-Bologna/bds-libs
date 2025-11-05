import { ForeignKey, NextSDRDateTypes, NextSdrEntity } from "@bds/next-sdr";
import { Set } from "./Set";

export class Job implements NextSdrEntity {
  id: number;
  name: string;
  data: any;
  set: Set;
  state: JobState;
  deferred: string;
  error: string;
  insertedFrom: string;
  hash: string;
  executableCheckEveryMillis: number;
  workData: any;
  insertTs: Date;
  lastExecutionTs: Date;

  fk_set: ForeignKey;

  nextSdrDateInformation = {
    insertTs: NextSDRDateTypes.ZonedDateTime,
    lastExecutionTs: NextSDRDateTypes.ZonedDateTime,
  };
}

export enum JobState {
  READY = "READY",
  RUNNING = "RUNNING",
  ERROR = "ERROR",
  DONE = "DONE",
}
