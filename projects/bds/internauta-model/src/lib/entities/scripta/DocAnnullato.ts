import { NextSDRDateTypes, NextSdrEntity } from "@bds/next-sdr";
import { Doc } from "./Doc";

import { NotaDoc } from "./NotaDoc";
import { Persona } from "../baborg/Persona";

export class DocAnnullato implements NextSdrEntity {
  id: number;
  tipo: TipoAnnullamento;
  idDoc: Doc;
  data: Date;
  idPersonaAnnullante: Persona;
  idNota: NotaDoc;
  version: string;

  nextSdrDateInformation = {
    data: NextSDRDateTypes.ZonedDateTime,
  };
}

export enum TipoAnnullamento {
  PRE_ANNULLATO = "PRE_ANNULLATO",
  ANNULLATO = "ANNULLATO",
  RIPRISTINATO = "RIPRISTINATO",
}
