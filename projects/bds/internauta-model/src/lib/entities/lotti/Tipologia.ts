import { NextSdrEntity, ForeignKey, NextSDRDateInformation, NextSDRDateTypes } from "@bds/next-sdr";

export class Tipologia implements NextSdrEntity {
  id: number;
  nome: string;
  attivo: boolean;
  version: string;

  fk_LottiList: ForeignKey;

  nextSdrDateInformation: NextSDRDateInformation = {};
}
