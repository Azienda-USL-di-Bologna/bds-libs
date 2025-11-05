import { NextSdrEntity, ForeignKey, NextSDRDateTypes } from "@bds/next-sdr";
import { Persona } from "../baborg/Persona";
import { Doc } from "./Doc";

export class DocDoc implements NextSdrEntity {
  id: number;
  idDocSorgente: Doc;
  idDocDestinazione: Doc;
  tipoCollegamento: TipoCollegamentoDoc;
  idPersonaCollegante: Persona;
  dataInserimentoRiga: Date;

  fk_idDocSorgente: ForeignKey;
  fk_idDocDestinazione: ForeignKey;
  fk_idPersonaCollegante: ForeignKey;
  version: string;

  nextSdrDateInformation = {
    dataCreazione: NextSDRDateTypes.ZonedDateTime,
  };
}

export enum TipoCollegamentoDoc {
  MONITORAGGIO = "MONITORAGGIO",
  PRECEDENTE = "PRECEDENTE",
  RACCOLTA_SEMPLICE = "RACCOLTA_SEMPLICE",
  COMPLETAMENTO_MONITORAGGIO = "COMPLETAMENTO_MONITORAGGIO"
}
