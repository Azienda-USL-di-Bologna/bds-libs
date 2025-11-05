import { NextSDRDateInformation, NextSDRDateTypes } from "@bds/next-sdr";

export class KrintLogDescription {
  descrizioneOperazione: string;
  idUtente: number;
  descrizioneUtente: string[];
  idOggetto: string;
  tipoOggetto: string;
  descrizioneOggetto: string;
  dataoraOperazione: Date;
  nextSdrDateInformation: NextSDRDateInformation = {
    dataoraOperazione: NextSDRDateTypes.ZonedDateTime,
  };
}
