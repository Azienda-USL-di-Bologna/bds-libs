import { NextSdrEntity, ForeignKey, NextSDRDateInformation } from "@bds/next-sdr";
import { Componente } from "./Componente";

export class GruppoLotto implements NextSdrEntity {
  id: number;
  tipo: TipoGruppo;
  componentiList: Componente[];
  version: string;

  fk_idLotto: ForeignKey;
  fk_componentiList: ForeignKey;

  nextSdrDateInformation: NextSDRDateInformation = {};
}

export enum TipoGruppo {
  PARTECIPANTE = "PARTECIPANTE",
  AGGIUDICATARIO = "AGGIUDICATARIO",
}
