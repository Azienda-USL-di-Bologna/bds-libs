import { NextSdrEntity, ForeignKey, NextSDRDateInformation, NextSDRDateTypes } from "@bds/next-sdr";
import { Tipologia } from "./Tipologia";
import { Contraente } from "./Contraente";
import { GruppoLotto } from "./GruppoLotto";
import { Doc } from "../scripta/Doc";

export class Lotto implements NextSdrEntity {
  id: number;
  cig: string;
  descrizioneLotto: string;
  idTipologia: Tipologia;
  oggetto: string;
  idContraente: Contraente;
  importoTotale: number;
  importoLiquidato: number;
  dataInizio: Date;
  dataCompletamento: Date;
  idDoc: Doc;
  version: string;
  gruppiList: GruppoLotto[];
  gruppiPartecipanti: GruppoLotto[];
  gruppiAggiudicatari: GruppoLotto[];

  fk_idTipologia: ForeignKey;
  fk_idContraente: ForeignKey;
  fk_gruppiList: ForeignKey;
  fk_idDoc: ForeignKey;

  nextSdrDateInformation: NextSDRDateInformation = {
    dataInizio: NextSDRDateTypes.LocalDate,
    dataCompletamento: NextSDRDateTypes.LocalDate,
  };
}
