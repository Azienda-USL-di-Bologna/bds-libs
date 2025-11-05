import { NextSDRDateInformation, NextSDRDateTypes, NextSdrEntity } from "@bds/next-sdr";

export class MdrStruttura implements NextSdrEntity {
  id: number;
  codiceEnte: number;
  idPadre: number;
  idCasella: number;
  descrizione: string;
  datain: Date;
  datafi: Date;
  tipoLegame: string;
  idAzienda: number;
  nextSdrDateInformation: NextSDRDateInformation = {
    datafi: NextSDRDateTypes.ZonedDateTime,
    datain: NextSDRDateTypes.ZonedDateTime,
  };
}
