import { NextSDRDateInformation } from "@bds/next-sdr";

export class SqlSimilarityContact {
  id: number;
  nome: string;
  cognome: string;
  categoria: string;
  descrizione: string;
  partitaIva: string;
  codiceFiscale: string;
  email: string;
  descrizioneIndirizzo: string;
  nextSdrDateInformation: NextSDRDateInformation = {};
}
