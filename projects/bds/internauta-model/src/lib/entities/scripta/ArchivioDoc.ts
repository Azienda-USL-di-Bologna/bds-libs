import { NextSdrEntity, ForeignKey, NextSDRDateTypes } from "@bds/next-sdr";
import { Persona } from "../baborg/Persona";
import { Archivio } from "./Archivio";
import { Doc } from "./Doc";

export class ArchivioDoc implements NextSdrEntity {
  id: number;
  idArchivio: Archivio;
  idDoc: Doc;
  idPersonaArchiviazione: Persona;
  dataArchiviazione: Date;
  idPersonaEliminazione: Persona;
  dataEliminazione: Date;
  dataInserimentoRiga: Date;
  version: string;

  fk_idArchivio: ForeignKey;
  fk_idDoc: ForeignKey;
  fk_idPersonaArchiviazione: ForeignKey;
  fk_idPersonaEliminazione: ForeignKey;

  nextSdrDateInformation = {
    dataArchiviazione: NextSDRDateTypes.ZonedDateTime,
    dataEliminazione: NextSDRDateTypes.ZonedDateTime,
    dataInserimentoRiga: NextSDRDateTypes.ZonedDateTime,
  };
}
