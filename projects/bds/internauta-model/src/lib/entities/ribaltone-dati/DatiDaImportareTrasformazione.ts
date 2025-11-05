import { NextSdrEntity, NextSDRDateInformation } from "@bds/next-sdr";

export class DatiDaImportareTrasformazione implements NextSdrEntity {
  id?: number;
  progressivoRiga?: number;
  idCasellaPartenza?: number;
  idCasellaArrivo?: number;
  idAzienda?: number;
  dataTrasformazione?: string; // Use string to represent ZonedDateTime
  motivo?: string;
  datainPartenza?: string; // Use string to represent ZonedDateTime
  dataoraOper?: string; // Use string to represent ZonedDateTime
  codiceEnte?: string;
  codiceAzienda?: string;
  version?: string; // Use string to represent ZonedDateTime

  nextSdrDateInformation: NextSDRDateInformation = {};
}
