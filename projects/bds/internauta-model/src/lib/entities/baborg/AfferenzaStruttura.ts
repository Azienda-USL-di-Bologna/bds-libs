import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";

export class AfferenzaStruttura implements NextSdrEntity {
  id: number;
  descrizione: string;
  codice: string;
  fk_utenteStrutturaSet: ForeignKey;
  version: string;
  nextSdrDateInformation: NextSDRDateInformation = {};
}
