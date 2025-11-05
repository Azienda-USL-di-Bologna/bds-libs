import { NextSdrEntity, ForeignKey, NextSDRDateTypes } from "@bds/next-sdr";
import { Persona } from "../baborg/Persona";

export class ArchivioDiInteresse implements NextSdrEntity {
  id: number;
  idPersona: Persona;
  idArchiviPreferiti: number[];
  idArchiviRecenti: number[];
  idArchiviFrequenti: number[];
  dataInserimentoRiga: Date;
  version: string;

  fk_idPersona: ForeignKey;

  nextSdrDateInformation = {
    dataInserimentoRiga: NextSDRDateTypes.ZonedDateTime,
  };
}
