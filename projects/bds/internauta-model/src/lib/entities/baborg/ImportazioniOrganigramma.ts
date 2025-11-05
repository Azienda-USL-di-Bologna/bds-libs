import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { Azienda } from "./Azienda";
import { Utente } from "./Utente";
import { Persona } from "./Persona";

export class ImportazioniOrganigramma implements NextSdrEntity {
  id: number;
  nomeFile: string;
  idUtente: Utente;
  fk_idUtente: ForeignKey;
  idPersona: Persona;
  fk_idPersona: ForeignKey;
  idAzienda: Azienda;
  fk_idAzienda: ForeignKey;
  tipo: string;
  esito: string;
  dataInserimentoRiga: Date;
  version: string;
  pathErrorCsv: string;
  nextSdrDateInformation: NextSDRDateInformation = {
    dataInserimentoRiga: NextSDRDateTypes.ZonedDateTime,
  };
}
