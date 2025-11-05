import { NextSDRDateTypes, NextSdrEntity } from "@bds/next-sdr";

export class MdrAppartenenti implements NextSdrEntity {
  id: number;
  codiceEnte: number;
  codiceMatricola: number;
  cognome: string;
  nome: string;
  codiceFiscale: string;
  idCasella: number;
  datain: Date;
  datafi: Date;
  tipoAppartenenza: string;
  username: string;
  dataAssunzione: Date;
  //dataDimissione: Date;
  idAzienda: number;
  nextSdrDateInformation = {
    dataAssunzione: NextSDRDateTypes.ZonedDateTime,
    datafi: NextSDRDateTypes.ZonedDateTime,
    datain: NextSDRDateTypes.ZonedDateTime,
  };
}
