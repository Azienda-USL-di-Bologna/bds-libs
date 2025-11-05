import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { Tag } from "./Tag";
import { Message } from "./Message";
import { Utente } from "../baborg/Utente";

export class MessageTag implements NextSdrEntity {
  id: number;
  idMessage: Message;
  idTag: Tag;
  idUtente: Utente;
  inserted: Date;
  additionalData: any;
  version: string;
  nextSdrDateInformation: NextSDRDateInformation = {
    inserted: NextSDRDateTypes.ZonedDateTime,
  };
  fk_idMessage: ForeignKey;
  fk_idTag: ForeignKey;
  fk_idUtente: ForeignKey;
}
