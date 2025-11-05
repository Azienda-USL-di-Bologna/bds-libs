import { NextSdrEntity, ForeignKey, NextSDRDateInformation } from "@bds/next-sdr";
import { Contatto } from "./Contatto";
import { DettaglioContatto } from "./DettaglioContatto";

export class Email implements NextSdrEntity {
  id: number;
  email: string;
  tipo: string;
  principale: boolean;
  descrizione: string;
  provenienza: string;
  pec: boolean;
  version: string;
  idContatto: Contatto;
  idDettaglioContatto: DettaglioContatto;
  nextSdrDateInformation: NextSDRDateInformation = {};
  fk_idDettaglioContatto: ForeignKey;
  fk_idContatto: ForeignKey;
}
