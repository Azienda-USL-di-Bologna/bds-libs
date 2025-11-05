import { NextSdrEntity, ForeignKey, NextSDRDateInformation } from "@bds/next-sdr";
import { Persona } from "../baborg/Persona";

export class FirmePersona implements NextSdrEntity {
  id: number;
  idPersona: Persona;
  predefinita: boolean;
  tipo: string;
  tramite: string;
  additionalData: any; // ???
  password: string; // transient
  version: string;
  nextSdrDateInformation: NextSDRDateInformation = {};
  fk_idPersona: ForeignKey;
}

export const TipiFirma = {
  CNS: "CNS",
  REMOTA: "REMOTA",
};
export enum TramiteFirma {
  APPLET = "APPLET",
  WEBSTART = "WEBSTART",
  INFOCERT = "INFOCERT",
  ARUBA = "ARUBA",
  NAMIRIAL = "NAMIRIAL",
  JR = "JR",
  MEDAS = "MEDAS",
  JNJ = "JNJ",
}
