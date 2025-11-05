import { NextSDRDateInformation, NextSDRDateTypes, NextSdrEntity } from "@bds/next-sdr";

export class MdrTrasformazioni implements NextSdrEntity {
  id: number;
  progressivoRiga: number;
  idCasellaPartenza: number;
  idCasellaArrivo: number;
  datainPartenza: Date;
  dataoraOper: Date;
  dataTrasformazione: Date;
  motivo: string;
  codiceEnte: number;
  idAzienda: number;
  nextSdrDateInformation: NextSDRDateInformation = {
    datainPartenza: NextSDRDateTypes.ZonedDateTime,
    dataoraOper: NextSDRDateTypes.ZonedDateTime,
    dataTrasformazione: NextSDRDateTypes.ZonedDateTime,
  };
}
