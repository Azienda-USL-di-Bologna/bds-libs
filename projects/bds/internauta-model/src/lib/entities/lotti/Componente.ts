import { NextSdrEntity, ForeignKey, NextSDRDateInformation } from "@bds/next-sdr";
import { RuoloComponente } from "./RuoloComponente";

export class Componente implements NextSdrEntity {
  id: number;
  codiceFiscale: string;
  ragioneSociale: string;
  idRuolo: RuoloComponente;
  version: string;

  combinedKey?: string; // Property optional per combinare due campi ed avere una chiave unica

  fk_idRuolo: ForeignKey;
  fk_idGruppo: ForeignKey;

  nextSdrDateInformation: NextSDRDateInformation = {};
}
