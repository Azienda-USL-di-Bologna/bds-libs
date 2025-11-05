import { NextSdrEntity, ForeignKey, NextSDRDateInformation } from "@bds/next-sdr";

export class Contraente implements NextSdrEntity {
  id: number;
  nome: string;
  attivo: boolean;
  version: string;

  fk_LottiList: ForeignKey;

  nextSdrDateInformation: NextSDRDateInformation = {};
}
