import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { Doc } from "../scripta/Doc";

export class MessageDoc implements NextSdrEntity {
  id: number;
  idDoc: Doc;
  scope: string;
  tipo: string;
  dataInserimento: Date;
  version: string;
  nextSdrDateInformation: NextSDRDateInformation = {
    dataInserimento: NextSDRDateTypes.ZonedDateTime,
  };
  fk_idDoc: ForeignKey;
  fk_idMessage: ForeignKey;
}
