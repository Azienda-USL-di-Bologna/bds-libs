import { NextSdrEntity, ForeignKey, NextSDRDateInformation } from "@bds/next-sdr";

export class TipologiaStruttura implements NextSdrEntity {
  id: number;
  tipologia: string;
  associaStrutture: boolean;
  ruoli: string[];
  predicati: string[];
  version: string;
  nextSdrDateInformation: NextSDRDateInformation = {};
}
