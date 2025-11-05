import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { Titolo } from "./Titolo";
import { Persona } from "../baborg/Persona";
import { Azienda } from "../baborg/Azienda";
import { Versione } from "./Versione";

export class RegistroCreazione implements NextSdrEntity {
  id: number;
  fk_idTitoloSorgente: ForeignKey;
  fk_idTitoloDestinazione: ForeignKey;
  fk_idPersona: ForeignKey;
  fk_idAzienda: ForeignKey;

  idTitoloSorgente: Titolo;
  idTitoloDestinazione: Titolo;
  idPersona: Persona;
  idAzienda: Azienda;
  idVersione: Versione;
  version: string;

  operazione: string;
  dataOra: Date;

  nextSdrDateInformation: NextSDRDateInformation = {
    dataOra: NextSDRDateTypes.ZonedDateTime,
  };
}

export enum OperazioneRegistroCreazione {
  CONVERGENZA = "CONVERGENZA",
  DIRAMAZIONE_PRINCIPALE = "DIRAMAZIONE_PRINCIPALE",
  DIRAMAZIONE_SECONDARIA = "DIRAMAZIONE_SECONDARIA",
  APERTURA = "APERTURA",
  CHIUSURA = "CHIUSURA",
}
