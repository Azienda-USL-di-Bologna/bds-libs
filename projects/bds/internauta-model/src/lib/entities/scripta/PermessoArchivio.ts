import { ForeignKey, NextSDRDateTypes, NextSdrEntity } from "@bds/next-sdr";
import { Azienda } from "../baborg/Azienda";
import { Persona } from "../baborg/Persona";
import { ArchivioDetail } from "./ArchivioDetail";

export class PermessoArchivio implements NextSdrEntity {
  id: number;
  idPersona: Persona;
  idArchivioDetail: ArchivioDetail;
  idAzienda: Azienda;
  dataCreazione: Date;
  version: string;
  bit: number;

  fk_idPersona;
  fk_idAzienda: ForeignKey;
  fk_idArchivioDetail: ForeignKey;

  nextSdrDateInformation = {
    dataCreazione: NextSDRDateTypes.ZonedDateTime,
  };
}

export enum DecimalePredicato {
  PASSAGGIO = 1,
  VISUALIZZA = 2,
  MODIFICA = 4,
  ELIMINA = 8,
  VICARIO = 16,
  RESPONSABILE_PROPOSTO = 32,
  RESPONSABILE = 64,
}

/* export enum TipoSoggettoPermessoArchivio {
  PERSONA = "PERSONA",
  STRUTTURA = "STRUTTURA"
} */
