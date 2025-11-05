import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { Persona } from "../baborg/Persona";
import { Struttura } from "../baborg/Struttura";
import { Doc } from "./Doc";
import { Registro } from "./Registro";

export class RegistroDoc implements NextSdrEntity {
  id: number;
  idDoc: Doc;
  idRegistro: Registro;
  numero: number;
  numeroVisualizzazione: string;
  anno: number;
  idPersonaRegistrante: Persona;
  idStrutturaRegistrante: Struttura;
  dataRegistrazione: Date;
  version: string;

  nextSdrDateInformation: NextSDRDateInformation = {
    dataRegistrazione: NextSDRDateTypes.ZonedDateTime,
  };

  fk_idDoc: ForeignKey;
  fk_idRegistro: ForeignKey;
}
