import { NextSdrEntity, ForeignKey, NextSDRDateInformation } from "@bds/next-sdr";
import { Contatto } from "./Contatto";
import { DettaglioContatto } from "./DettaglioContatto";

export class Telefono implements NextSdrEntity {
  id: number;
  numero: string;
  tipo: string;
  principale: boolean;
  descrizione: string;
  fax: boolean;
  provenienza: string;
  version: string;
  idContatto: Contatto;
  idDettaglioContatto: DettaglioContatto;
  nextSdrDateInformation: NextSDRDateInformation = {};

  fk_idDettaglioContatto: ForeignKey;
  fk_idContatto: ForeignKey;
}
