import { NextSdrEntity, ForeignKey, NextSDRDateInformation } from "@bds/next-sdr";

export class Ruolo implements NextSdrEntity {
  id: number;
  nome: string;
  nomeBreve: string;
  mascheraBit: number;
  superAziendale: boolean;
  version: string;
  ruoliGestibili: string[];
  inGestioneRuoli: boolean;
  ordineInterfaccia: number;

  nextSdrDateInformation: NextSDRDateInformation = {};
}
