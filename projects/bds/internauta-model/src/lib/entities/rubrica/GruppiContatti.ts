import { NextSdrEntity, ForeignKey, NextSDRDateInformation } from "@bds/next-sdr";
import { Contatto } from "./Contatto";
import { DettaglioContatto } from "./DettaglioContatto";

export class GruppiContatti implements NextSdrEntity {
  id: number;
  version: string;
  idContatto: Contatto;
  idGruppo: Contatto;
  idDettaglioContatto: DettaglioContatto;
  nextSdrDateInformation: NextSDRDateInformation = {};
  fk_idDettaglioContatto: ForeignKey;
}
