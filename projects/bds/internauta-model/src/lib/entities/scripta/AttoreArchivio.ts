import { NextSdrEntity, ForeignKey, NextSDRDateTypes } from "@bds/next-sdr";
import { Persona } from "../baborg/Persona";
import { Struttura } from "../baborg/Struttura";
import { Archivio } from "./Archivio";

export class AttoreArchivio implements NextSdrEntity {
  id: number;
  idArchivio: Archivio;
  idPersona: Persona;
  idStruttura: Struttura;
  ruolo: RuoloAttoreArchivio;
  dataInserimentoRiga: Date;
  version: string;

  fk_idArchivio: ForeignKey;
  fk_idPersona: ForeignKey;
  fk_idStruttura: ForeignKey;

  nextSdrDateInformation = {
    dataInserimentoRiga: NextSDRDateTypes.ZonedDateTime,
  };
}

export enum RuoloAttoreArchivio {
  RESPONSABILE = "RESPONSABILE",
  CREATORE = "CREATORE",
  VICARIO = "VICARIO",
  RESPONSABILE_PROPOSTO = "RESPONSABILE_PROPOSTO",
}
