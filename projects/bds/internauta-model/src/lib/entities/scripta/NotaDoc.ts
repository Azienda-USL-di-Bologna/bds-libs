import { NextSdrEntity, NextSDRDateTypes } from "@bds/next-sdr";
import { Doc } from "./Doc";
import { Persona } from "../baborg/Persona";

export class NotaDoc implements NextSdrEntity {
  id: number;
  //private _tipo: TipoNotaDoc;
  tipo: TipoNotaDoc;
  testo: string;
  idDoc: Doc;
  idPersonaInserente: Persona;
  dataInserimentoRiga: Date;
  version: string;
  nextSdrDateInformation = {
    dataCreazione: NextSDRDateTypes.ZonedDateTime,
  };

  /*public get tipo(): TipoNotaDoc {
    return this._tipo;
  }
  public set tipo(value: string) {
    this._tipo = TipoNotaDoc[value];
  }*/
}

export enum TipoNotaDoc {
  ANNULLAMENTO = "ANNULLAMENTO",
  VERSAMENTO = "VERSAMENTO",
  DOCUMENTO = "DOCUMENTO",
  FLUSSO = "FLUSSO",
}
