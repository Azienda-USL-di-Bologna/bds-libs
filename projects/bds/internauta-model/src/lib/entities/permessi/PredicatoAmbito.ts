import { NextSDRDateInformation, NextSdrEntity } from "@bds/next-sdr";
import { Predicato } from "./Predicato";

export class PredicatoAmbito implements NextSdrEntity {
  id: number;
  idPredicato: Predicato;
  tipo: string;
  ambito: string;
  idPredicatiAmbitiAmbitiImpliciti: number[];
  predicatiAmbitiAmbitiImpliciti: PredicatoAmbito[];
  idAziende: number[];
  ruoliGestori: string[];
  nextSdrDateInformation: NextSDRDateInformation = {};
}
