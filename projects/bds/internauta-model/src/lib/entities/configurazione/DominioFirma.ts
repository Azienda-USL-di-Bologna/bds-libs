import { NextSdrEntity, ForeignKey, NextSDRDateInformation } from "@bds/next-sdr";
export class DominioFirma implements NextSdrEntity {
  codice: string;
  nome: string;
  version: string;

  nextSdrDateInformation: NextSDRDateInformation = {};
}

export const DominiFirma = {
  frAUSLBO: "frAUSLBO",
  frAUSLPR: "frAUSLPR",
  frAOPR: "frAOPR",
  frAslImola: "frAslImola",
  firma: "firma",
};
