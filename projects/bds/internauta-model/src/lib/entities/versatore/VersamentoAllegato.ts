import { NextSDRDateInformation, NextSDRDateTypes, NextSdrEntity } from "@bds/next-sdr";
import { Allegato } from "../scripta/Allegato";
import { StatoVersamento, Versamento } from "./Versamento";

export class VersamentoAllegato implements NextSdrEntity {
  id: number;
  idVersamento: Versamento;
  idAllegato: Allegato;
  stato: StatoVersamento;
  codiceErrore: string;
  descrizioneErrore: string;
  dataInserimento: Date;
  version: string;

  nextSdrDateInformation: NextSDRDateInformation = {
    dataInserimento: NextSDRDateTypes.ZonedDateTime,
  };
}
