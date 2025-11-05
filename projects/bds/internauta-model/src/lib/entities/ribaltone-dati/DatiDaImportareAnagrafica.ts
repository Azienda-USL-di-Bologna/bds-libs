import { NextSdrEntity, NextSDRDateInformation } from "@bds/next-sdr";

export class DatiDaImportareAnagrafica implements NextSdrEntity {
  id: number;
  codiceEnte: string;
  codiceMatricola: string;
  cognome: string;
  nome: string;
  codiceFiscale: string;
  email: string;
  idAzienda: number;
  passwordHash: string;
  codiceAzienda: string;
  version: string;

  nextSdrDateInformation: NextSDRDateInformation = {};
}
