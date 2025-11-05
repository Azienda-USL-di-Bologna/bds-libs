import { NextSdrEntity, ForeignKey, NextSDRDateInformation } from "@bds/next-sdr";
import { Message } from "./Message";

export class RawMessage implements NextSdrEntity {
  id: number;
  rawData: string;
  idMessage: Message;
  version: string;
  nextSdrDateInformation: NextSDRDateInformation = {};
  fk_idMessage: ForeignKey;
}
