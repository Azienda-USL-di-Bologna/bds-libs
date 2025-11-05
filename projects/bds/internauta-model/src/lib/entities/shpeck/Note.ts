import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { Message } from "./Message";
import { Utente } from "../baborg/Utente";

export class Note implements NextSdrEntity {
  id: number;
  idMessage: Message;
  idUtente: Utente;
  memo: string;
  createTime: Date;
  updateTime: Date;
  version: string;
  nextSdrDateInformation: NextSDRDateInformation = {
    updateTime: NextSDRDateTypes.ZonedDateTime,
    createTime: NextSDRDateTypes.ZonedDateTime,
  };

  fk_idMessage: ForeignKey;
  fk_idUtente: ForeignKey;
}
