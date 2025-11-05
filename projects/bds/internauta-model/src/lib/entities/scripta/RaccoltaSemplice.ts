import { ForeignKey, NextSDRDateInformation, NextSdrEntity} from "@bds/next-sdr";

export class RaccoltaSemplice implements NextSdrEntity {
  id: number;
  applicazioneChiamante: string;
  creatore: string;
  tipo: string;
  version: string;

  fk_idDoc: ForeignKey;

  nextSdrDateInformation?: NextSDRDateInformation
}