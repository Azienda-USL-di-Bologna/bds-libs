import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { Azienda } from "../baborg/Azienda";
import { MassimarioOLD } from "./MassimarioOLD";

export class TitoloOLD implements NextSdrEntity {
  id: number;
  nome: string;
  classificazione: string;
  dataInserimentoRiga: Date;
  chiuso: boolean;
  fk_idAzienda: ForeignKey;
  idAzienda: Azienda;
  fk_idTitoloPadre: ForeignKey;
  idTitoloPadre: TitoloOLD;
  massimario: MassimarioOLD[];
  version: string;
  livello: number;
  foglia: boolean;
  nextSdrDateInformation: NextSDRDateInformation = {
    dataInserimentoRiga: NextSDRDateTypes.ZonedDateTime,
  };
}
