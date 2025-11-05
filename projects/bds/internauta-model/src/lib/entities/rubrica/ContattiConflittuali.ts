import { NextSdrEntity, ForeignKey, NextSDRDateInformation } from "@bds/next-sdr";

export class ContattiConflittuali implements NextSdrEntity {
  id: number;
  idContatti: number[];
  motivazione: String;
  version: string;
  nextSdrDateInformation: NextSDRDateInformation = {};

  fk_idContatti: ForeignKey;
}

export enum MotivazioneConflitto {
  CONTATTO_DUPLICATO = "CONTATTO_DUPLICATO",
}
