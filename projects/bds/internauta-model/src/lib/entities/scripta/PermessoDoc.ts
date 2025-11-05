import { NextSdrEntity, ForeignKey, NextSDRDateTypes } from "@bds/next-sdr";
import { Persona } from "../baborg/Persona";
import { DocDetail } from "./DocDetail";
import { Azienda } from "../baborg/Azienda";

export class PermessoDoc implements NextSdrEntity {
  id: number;
  idDocDetail: DocDetail;
  idPersona: Persona;
  bitVisibilita: number;
  dataDocumento: Date;
  idAzienda: Azienda;

  fk_idPersona: ForeignKey;
  fk_idDocDetail: ForeignKey;
  fk_idAzienda: ForeignKey;

  nextSdrDateInformation = {
    dataDocumento: NextSDRDateTypes.ZonedDateTime,
  };
}

export enum DecimaleAttributoVisibilita {
  MIO_DOCUMENTO = 1,
  PIENA_VISIBILITA = 2,
}
