import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { Azienda } from "./Azienda";
import { PecProvider } from "./PecProvider";
import { PecAzienda } from "./PecAzienda";
import { Tag } from "../shpeck/Tag";
import { Folder } from "../shpeck/Folder";

export class Pec implements NextSdrEntity {
  id: number;
  indirizzo: string;
  username: string;
  password: string;
  attiva: boolean;
  publicataIPA: boolean;
  messagePolicy: number;
  perRiservato: boolean;
  idPecProvider: PecProvider;
  fk_idPecProvider: ForeignKey;
  idAzienda: Azienda;
  fk_idAzienda: ForeignKey;
  descrizione: string;
  massiva: boolean;
  chiusa: boolean;
  giorniBozza: number;
  pecAziendaList: PecAzienda[];
  tagList: Tag[];
  folderList: Folder[];
  version: string;
  nextSdrDateInformation: NextSDRDateInformation = {};
}
