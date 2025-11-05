import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { Pec } from "../baborg/Pec";
import { Applicazione } from "../configurazione/Applicazione";
import { MessageAddress } from "./MessageAddress";
import { MessageDoc } from "./MessageDoc";
import { MessageFolder } from "./MessageFolder";
import { MessageTag } from "./MessageTag";
import { Recepit } from "./Recepit";
import { Note } from "./Note";

export class Message implements NextSdrEntity {
  id: number;
  uuidMessage: string;
  idPec: Pec;
  idApplicazione: Applicazione;
  idRelated: Message;
  subject: string;
  messageStatus: string;
  inOut: string;
  createTime: Date;
  updateTime: Date;
  receiveDateProvider: Date;
  messageType: string;
  isPec: boolean;
  attachmentsNumber: number;
  uuidRepository: string;
  pathRepository: string;
  name: string;
  receiveTime: Date;
  seen: boolean;
  idRecepit: Recepit;
  idMessagePecgw: number;
  version: string;
  nextSdrDateInformation: NextSDRDateInformation = {
    createTime: NextSDRDateTypes.ZonedDateTime,
    updateTime: NextSDRDateTypes.ZonedDateTime,
    receiveTime: NextSDRDateTypes.ZonedDateTime,
    receiveDateProvider: NextSDRDateTypes.ZonedDateTime,
  };
  fk_idPec: ForeignKey;
  fk_idRelated: ForeignKey;
  fk_messageAddressList: ForeignKey;
  fk_messageTagList: ForeignKey;
  fk_messageFolderList: ForeignKey;
  fk_idRelatedList: ForeignKey;
  fk_noteList: ForeignKey;

  messageAddressList: MessageAddress[];
  messageTagList: MessageTag[];
  messageFolderList: MessageFolder[];
  messageDocList: MessageDoc[];
  idRelatedList: Message[];
  noteList: Note[];
}

export const InOut = {
  IN: "IN",
  OUT: "OUT",
};

export const MessageStatus = {
  RECEIVED: "RECEIVED",
  SENT: "SENT",
  TO_SEND: "TO_SEND",
  WAITING_RECEPIT: "WAITING_RECEPIT",
  ERROR: "ERROR",
  CONFIRMED: "CONFIRMED",
};

export const MessageType = {
  ERROR: "ERROR",
  MAIL: "MAIL",
  PEC: "PEC",
  RECEPIT: "RECEPIT",
  DRAFT: "DRAFT",
};
