import { NextSDRDateInformation, NextSDRDateTypes, NextSdrEntity } from "@bds/next-sdr";
import { Struttura } from "../baborg/Struttura";

export class Smistamento implements NextSdrEntity {
  id: number;
  idStruttuta: Struttura;
  data_inserimento: Date;
  version: string;
  nextSdrDateInformation: NextSDRDateInformation = {
    data_inserimento: NextSDRDateTypes.ZonedDateTime,
  };
}
