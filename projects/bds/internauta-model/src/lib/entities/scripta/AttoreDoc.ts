import { NextSdrEntity, ForeignKey, NextSDRDateTypes } from "@bds/next-sdr";
import { Persona } from "../baborg/Persona";
import { Struttura } from "../baborg/Struttura";
import { Doc } from "./Doc";

export class AttoreDoc implements NextSdrEntity {
  id: number;
  idDoc: Doc;
  idPersona: Persona;
  idStruttura: Struttura;
  ruolo: RuoloAttoreDoc;
  sullaScrivania: Boolean;
  ordinale: number;
  dataInserimentoRiga: Date;
  version: string;

  fk_idPersona: ForeignKey;
  fk_idDoc: ForeignKey;
  fk_idStruttura: ForeignKey;

  nextSdrDateInformation = {
    dataInserimentoRiga: NextSDRDateTypes.ZonedDateTime,
  };
}

export enum RuoloAttoreDoc {
  ASSEGNATARIO_INTERNO = "ASSEGNATARIO_INTERNO",
  REDAZIONE = "REDAZIONE",
  RICEZIONE = "RICEZIONE",
  CONTROLLO_SEGRETERIA = "CONTROLLO_SEGRETERIA",
  FIRMA = "FIRMA",
  RESPONSABILE_PROCEDIMENTO = "RESPONSABILE_PROCEDIMENTO",
  DIRETTORE_AMMINISTRATIVO = "DIRETTORE_AMMINISTRATIVO",
  DIRETTORE_SANITARIO = "DIRETTORE_SANITARIO",
  DIRETTORE_SCIENTIFICO = "DIRETTORE_SCIENTIFICO",
  DIRETTORE_GENERALE = "DIRETTORE_GENERALE",
  RESCRITTO = "RESCRITTO",
  ASSEGNATARIO = "ASSEGNATARIO",
  SPEDIZIONE_MANUALE = "SPEDIZIONE_MANUALE",
  APPROVAZIONE = "APPROVAZIONE",
  DIRETTORE_AFFARI_GENERALI_LEGALI = "DIRETTORE_AFFARI_GENERALI_LEGALI",
  VISTI = "VISTI",
  PARERI = "PARERI",
  UFFICIO_ATTI = "UFFICIO_ATTI",
  RESPONSABILE = "RESPONSABILE",
  SEGRETARIO = "SEGRETARIO",
  VICARIO_DIRETTORE_GENERALE = "VICARIO_DIRETTORE_GENERALE",
  VEDENZA_EMERGENZA = "VEDENZA_EMERGENZA",
}
