import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { Azienda } from "../baborg/Azienda";
import { Massimario } from "./Massimario";
import { Versione } from "./Versione";

export class Titolo implements NextSdrEntity {
  id: number;
  fk_idAzienda: ForeignKey;
  fk_idTitoloPadre: ForeignKey;
  fk_idVersione: ForeignKey;
  fk_massimarioTitolo: ForeignKey;

  idAzienda: Azienda;
  idTitoloPadre: Titolo;
  idVersione: Versione;
  idMassimarioTitolo: Massimario[];

  version: string;

  nome: string;
  classificazione: string;
  descrizione: string;
  note: string;
  dataInserimentoRiga: Date;
  chiuso: boolean;
  livello: number;
  foglia: boolean;
  idEsterno: number;

  nextSdrDateInformation: NextSDRDateInformation = {
    dataInserimentoRiga: NextSDRDateTypes.ZonedDateTime,
  };
}
