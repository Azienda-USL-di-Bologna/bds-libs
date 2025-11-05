import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { Azienda } from "../baborg/Azienda";

export class Versione implements NextSdrEntity {
  id: number;
  fk_idAzienda: ForeignKey;

  idAzienda: Azienda;

  version: string;

  stato: string;
  classificazione: string;
  dataInizio: Date;
  dataFine: Date;
  descrizione: string;
  note: string;

  nextSdrDateInformation: NextSDRDateInformation = {
    dataInizio: NextSDRDateTypes.ZonedDateTime,
    dataFine: NextSDRDateTypes.ZonedDateTime,
  };
}
