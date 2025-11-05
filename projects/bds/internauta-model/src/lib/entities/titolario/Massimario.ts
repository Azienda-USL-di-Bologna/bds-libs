import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { Titolo } from "./Titolo";
import { Azienda } from "../baborg/Azienda";
import { MassimarioTitolo } from "./MassimarioTitolo";

export class Massimario implements NextSdrEntity {
  id: number;
  fk_idAzienda: ForeignKey;
  fk_idMassimarioTitolo: ForeignKey;

  idMassimarioTitolo: MassimarioTitolo;
  idAzienda: Azienda;
  version: string;

  massimarioTitoliList: MassimarioTitolo[];
  titoli: Titolo[];
  nome: string;
  descrizioneTenuta: string;
  anniTenuta: number;
  dataInserimentoRiga: Date;
  dataInizio: Date;
  dataFine: Date;
  eliminato: boolean;

  nextSdrDateInformation: NextSDRDateInformation = {
    dataInserimentoRiga: NextSDRDateTypes.ZonedDateTime,
    dataInizio: NextSDRDateTypes.ZonedDateTime,
    dataFine: NextSDRDateTypes.ZonedDateTime,
  };
}
