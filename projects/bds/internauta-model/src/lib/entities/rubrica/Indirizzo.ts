import { NextSdrEntity, ForeignKey, NextSDRDateInformation } from "@bds/next-sdr";
import { Contatto } from "./Contatto";
import { DettaglioContatto } from "./DettaglioContatto";

export class Indirizzo implements NextSdrEntity {
  id: number;
  descrizione: string;
  cap: string;
  via: string;
  civico: string;
  comune: string;
  provincia: string;
  nazione: string;
  tipo: string;
  principale: boolean;
  provenienza: string;
  version: string;
  idContatto: Contatto;
  idDettaglioContatto: DettaglioContatto;
  nextSdrDateInformation: NextSDRDateInformation = {};

  fk_idDettaglioContatto: ForeignKey;
  fk_idContatto: ForeignKey;
}
