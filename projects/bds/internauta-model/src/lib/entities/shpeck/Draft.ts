import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { Message } from "./Message";
import { Pec } from "../baborg/Pec";
import { Utente } from "../baborg/Utente";

export class Draft implements NextSdrEntity {
  id: number;
  idPec: Pec;
  subject: string;
  toAddresses: string[];
  ccAddresses: string[];
  hiddenRecipients: boolean;
  createTime: Date;
  updateTime: Date;
  attachmentsNumber: number;
  attachmentsName: string[];
  body: string;
  eml: any;
  idMessageRelated: Message;
  messageRelatedType: string;
  idUtente: Utente;
  version: string;
  nextSdrDateInformation: NextSDRDateInformation = {
    createTime: NextSDRDateTypes.ZonedDateTime,
    updateTime: NextSDRDateTypes.ZonedDateTime,
  };
  fk_idPec: ForeignKey;
  fk_idUtente: ForeignKey;
  fk_idMessageRelated: ForeignKey;
}

export const MessageRelatedType = {
  REPLIED: "REPLIED",
  REPLIED_ALL: "REPLIED_ALL",
  FORWARDED: "FORWARDED",
};
