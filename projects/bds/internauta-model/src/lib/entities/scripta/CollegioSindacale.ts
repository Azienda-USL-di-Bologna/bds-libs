import { NextSdrEntity, NextSDRDateTypes } from "@bds/next-sdr";
import { Doc } from "./Doc";
import { Persona } from "../baborg/Persona";
import { Azienda } from "../baborg/Azienda";

export class CollegioSindacale implements NextSdrEntity {
  id: number;
  email: string;
  idAzienda: Azienda;
  attivo: boolean;
  predefinita: boolean;
  version: string;
  nextSdrDateInformation = {};
}
