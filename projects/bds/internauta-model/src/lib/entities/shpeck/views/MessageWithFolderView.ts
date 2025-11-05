import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { Message } from "../Message";
import { Pec } from "../../baborg/Pec";
import { Applicazione } from "../../configurazione/Applicazione";
import { Folder } from "../Folder";
import { MessageAddress } from "../MessageAddress";
import { MessageFolder } from "../MessageFolder";
import { MessageTag } from "../MessageTag";
import { Note } from "../Note";
import { Recepit } from "../Recepit";

export class MessageWithFolderView implements NextSdrEntity {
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

  idFolder: Folder;
  deleted: boolean;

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
  idRelatedList: Message[];
  noteList: Note[];
}
