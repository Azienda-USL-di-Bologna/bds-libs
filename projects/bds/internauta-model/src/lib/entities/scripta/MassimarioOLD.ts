import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { TitoloOLD } from "./TitoloOLD";
import { Azienda } from "../baborg/Azienda";

export class MassimarioOLD implements NextSdrEntity {
  id: number;
  nome: string;
  descrizioneTenuta: string;
  anniTenuta: number;
  dataInserimentoRiga: Date;
  titoli: TitoloOLD[];
  version: string;
  fk_idAzienda: ForeignKey;
  idAzienda: Azienda;
  nextSdrDateInformation: NextSDRDateInformation = {
    dataInserimentoRiga: NextSDRDateTypes.ZonedDateTime,
  };
}
