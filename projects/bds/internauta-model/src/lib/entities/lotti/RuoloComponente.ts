import { NextSdrEntity, ForeignKey, NextSDRDateInformation } from "@bds/next-sdr";

export class RuoloComponente implements NextSdrEntity {
  id: number;
  nome: string;
  attivo: boolean;
  version: string;

  fk_ComponentiList: ForeignKey;

  nextSdrDateInformation: NextSDRDateInformation = {};
}
