import { NextSDRDateInformation, NextSdrEntity } from "@bds/next-sdr";

export class ParametroAziende implements NextSdrEntity {
  id: number;
  nome: string;
  valore: any;
  idApplicazioni: string[];
  idAziende: number[];
  version: string;
  nextSdrDateInformation: NextSDRDateInformation = {};
}
