import { NextSdrEntity, ForeignKey, NextSDRDateInformation } from "@bds/next-sdr";
import { Struttura } from "./Struttura";
import { TipologiaStruttura } from "./TipologiaStruttura";

export class AttributiStruttura implements NextSdrEntity {
  id: number;
  idStruttura: Struttura;
  idTipologiaStruttura: TipologiaStruttura;

  fk_idStruttura: ForeignKey;
  fk_idTipologiaStruttura: ForeignKey;

  nextSdrDateInformation: NextSDRDateInformation = {};
}
