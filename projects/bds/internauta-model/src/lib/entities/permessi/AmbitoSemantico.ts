import { NextSDRDateInformation, NextSdrEntity } from "@bds/next-sdr";
import { PredicatoAmbito } from "./PredicatoAmbito";

export class AmbitoSemantico implements NextSdrEntity {
  id: number;
  semantica: string;
  predicatiAmbiti: PredicatoAmbito[];
  idPredicatiAmbiti: number[];
  default_ambito: boolean;
  idAziende: number[];
  nextSdrDateInformation: NextSDRDateInformation = {};
}
