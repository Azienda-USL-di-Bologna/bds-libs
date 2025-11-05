import { ForeignKey, NextSDRDateInformation, NextSDRDateTypes, NextSdrEntity } from "@bds/next-sdr";
import { Archivio } from "../scripta/Archivio";

export class SessioneVersamento implements NextSdrEntity {
  id: number;
  tipologia: TipologiaSessioneVersamento;
  timeInterval: any;
  idArchivio: Archivio;
  version: string;

  fk_idArchivio: ForeignKey;

  nextSdrDateInformation: NextSDRDateInformation = {
    // timeInterval: NextSDRDateTypes.ZonedDateTime
  };
}

export enum TipologiaSessioneVersamento {
  FORZATURA = "FORZATURA",
  INVIO_GIORNALIERO = "INVIO_GIORNALIERO",
  CHIUSURA_FASCICOLO = "CHIUSURA_FASCICOLO",
}
