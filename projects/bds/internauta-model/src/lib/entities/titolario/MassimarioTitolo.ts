import { Titolo } from "./Titolo";
import { Massimario } from "./Massimario";
import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { DettaglioContatto } from "../rubrica/DettaglioContatto";

export class MassimarioTitolo implements NextSdrEntity {
  id: number;
  fk_idTitolo: ForeignKey;
  fk_idMassimario: ForeignKey;

  idTitolo: Titolo;
  idMassimario: Massimario;
  version: string;

  dataInizio: Date;
  dataFine: Date;
  eliminato: boolean;
  dataInserimentoRiga: Date;

  nextSdrDateInformation: NextSDRDateInformation = {
    dataInizio: NextSDRDateTypes.ZonedDateTime,
    dataFine: NextSDRDateTypes.ZonedDateTime,
  };
}
