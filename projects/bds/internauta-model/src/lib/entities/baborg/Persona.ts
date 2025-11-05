import { NextSdrEntity, ForeignKey, NextSDRDateInformation, NextSDRDateTypes } from "@bds/next-sdr";
import { ImpostazioniApplicazioni } from "../configurazione/ImpostazioniApplicazioni";
import { Contatto } from "../rubrica/Contatto";
import { PermessoEntitaStoredProcedure } from "../transient/PermessoEntitaStoredProcedure";
import { Utente } from "./Utente";
export class Persona implements NextSdrEntity {
  id: number;
  descrizione: string;
  nome: string;
  cognome: string;
  attiva: boolean;
  bitRuoli: number;
  codiceFiscale: string;
  permessi: PermessoEntitaStoredProcedure[];
  impostazioniApplicazioniList: ImpostazioniApplicazioni[];
  messaggiVisti: number[];
  permessiPec: any;
  idContatto: Contatto;
  accessibilita: boolean;
  idSecondario: string;
  version: string;
  utenteList: Utente[];
  descToSearch: string;

  fk_utenteList: ForeignKey;
  fk_idContatto: ForeignKey;
  fk_idAziendaDefault: ForeignKey;
  dataSpegnimento: Date;
  nextSdrDateInformation: NextSDRDateInformation = {
    dataSpegnimento: NextSDRDateTypes.ZonedDateTime,
  };
}
