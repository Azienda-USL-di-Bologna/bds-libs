import { NextSdrEntity, NextSDRDateInformation, NextSDRDateTypes, ForeignKey } from "@bds/next-sdr";
import { Doc } from "./Doc";

export class Monitoraggio implements NextSdrEntity {
  id: number;
  idDoc: Doc;
  monitorato: boolean;
  completato: boolean;
  dataScadenza: Date;
  dataCompletamento: Date;
  dataInizioMonitoraggio: Date;
  note: string;
  version: string;
  statusMonitoraggio: StatusMonitoraggio;

  fk_idDoc: ForeignKey;

  nextSdrDateInformation: NextSDRDateInformation = {
    dataInizioMonitoraggio: NextSDRDateTypes.ZonedDateTime,
  };

  /*constructor(
    monitorato?: boolean,
    completato?: boolean,
    dataScadenza?: Date,
    dataCompletamento?: Date,
    note?: string
  ) {
    this.monitorato = monitorato ?? false;
    this.completato = completato ?? false;
    this.dataScadenza = dataScadenza ?? null;
    this.dataCompletamento = dataCompletamento ?? null;
    this.note = note ?? "";
  }*/
}

export enum StatusMonitoraggio {
  COMPLETATO = "COMPLETATO",
  IN_CORSO = "IN_CORSO",
  SCADUTO = "SCADUTO",
}
