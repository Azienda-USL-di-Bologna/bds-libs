import { NextSDRDateInformation, NextSDRDateTypes, NextSdrEntity } from "@bds/next-sdr";

export class TipologiaRaccoltaSemplice implements NextSdrEntity {
  id: number;
  descrizione: string;
  version: string;
  dataAttivazione: Date;
  dataDisattivazione: Date;
  
  nextSdrDateInformation: NextSDRDateInformation = {
    dataAttivazione: NextSDRDateTypes.ZonedDateTime,
    dataDisattivazione: NextSDRDateTypes.ZonedDateTime
  };
}