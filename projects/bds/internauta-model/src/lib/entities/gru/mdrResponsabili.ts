import { NextSDRDateInformation, NextSDRDateTypes, NextSdrEntity } from "@bds/next-sdr";

export class MdrResponsabili implements NextSdrEntity {
  id: number;
  codiceEnte: number;
  codiceMatricola: number;
  idCasella: number;
  datain: Date;
  datafi: Date;
  tipo: string;
  idAzienda: number;
  nextSdrDateInformation: NextSDRDateInformation = {
    datafi: NextSDRDateTypes.ZonedDateTime,
    datain: NextSDRDateTypes.ZonedDateTime,
  };
}
