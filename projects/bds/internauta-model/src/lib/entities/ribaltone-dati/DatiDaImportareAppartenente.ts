import { NextSdrEntity, NextSDRDateInformation } from "@bds/next-sdr";

export class DatiDaImportareAppartenente implements NextSdrEntity {
  id: number;
  codiceEnte: string;
  codiceMatricola: string;
  cognome: string;
  nome: string;
  codiceFiscale: string;
  idCasella: number;
  idAzienda: number;
  tipoAppartenenza: string;
  username: string;
  codiceAzienda: string;
  responsabile: boolean;
  version: string;

  nextSdrDateInformation: NextSDRDateInformation = {};
}
