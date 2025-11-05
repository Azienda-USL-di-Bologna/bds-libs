import { NextSdrEntity, ForeignKey, NextSDRDateInformation } from "@bds/next-sdr";

export class Predicato implements NextSdrEntity {
  id: number;
  predicato: string;
  descrizione: string;
  ruoliGestori: string[];
  implicitiPerRuoli: string[];
  fk_permessoList: ForeignKey;
  nextSdrDateInformation: NextSDRDateInformation = {};
}
