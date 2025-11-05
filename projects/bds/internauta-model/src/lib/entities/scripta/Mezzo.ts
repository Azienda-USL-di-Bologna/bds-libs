import { NextSDRDateInformation, NextSdrEntity } from "@bds/next-sdr";

export class Mezzo implements NextSdrEntity {
  id: number;
  codice: CodiceMezzo;
  descrizione: string;
  version: string;
  nextSdrDateInformation: NextSDRDateInformation = {};
}

export enum CodiceMezzo {
  PEC = "PEC",
  BABEL = "BABEL",
  MAIL = "MAIL",
  POSTA_ORDINARIA = "POSTA_ORDINARIA",
  FAX = "FAX",
  RACCOMANDATA = "RACCOMANDATA",
  TELEFONO = "TELEFONO",
}
