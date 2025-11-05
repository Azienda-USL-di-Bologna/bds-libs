import { ForeignKey, NextSDRDateInformation, NextSdrEntity } from "@bds/next-sdr";
import { Azienda } from "../baborg/Azienda";
import { TipologiaDoc } from "./Doc";

export class Registro implements NextSdrEntity {
  id: number;
  idAzienda: Azienda;
  codice: CODICI_REGISTRO;
  ufficiale: boolean;
  attivo: boolean;
  descrizione: string;
  version: string;
  nextSdrDateInformation: NextSDRDateInformation = {};
  fk_idAzienda: ForeignKey;
  tipologieGestite: TipologiaDoc[];
  scopo: SCOPO_REGISTRO;
}

export enum CODICI_REGISTRO {
  PG = "PG",
  DETE = "DETE",
  DELI = "DELI",
  RS = "RS",
  FASCICOLO = "FASCICOLO",
  PROP_PG = "PROP_PG",
  PROP_DETE = "PROP_DETE",
  PROP_DELI = "PROP_DELI",
  PROP_RS = "PROP_RS",
  GEDI = "GEDI",
  RGPICO = "RGPICO",
  RGDETE = "RGDETE",
  RGDELI = "RGDELI",
}
export enum SCOPO_REGISTRO {
  BOZZA = "BOZZA",
  REGISTRAZIONE = "REGISTRAZIONE",
}
