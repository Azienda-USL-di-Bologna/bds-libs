import { NextSdrEntity, ForeignKey, NextSDRDateTypes } from "@bds/next-sdr";
import { Azienda } from "../baborg/Azienda";
import { Persona } from "../baborg/Persona";
import { Allegato } from "./Allegato";
import { ArchivioDoc } from "./ArchivioDoc";
import { AttoreDoc } from "./AttoreDoc";
import { RegistroDoc } from "./RegistroDoc";
import { Related } from "./Related";
import { NoteVersamento } from "./NoteVersamento";
import { Pec } from "../baborg/Pec";
import { NotaDoc } from "./NotaDoc";
import { DocAnnullato } from "./DocAnnullato";
import { Lotto } from "../lotti/Lotto";
import { DocDoc } from "./DocDoc";

export class Doc implements NextSdrEntity {
  id: number;
  additionalData: any;
  allegati: Allegato[];
  archiviDocList: ArchivioDoc[];
  attoriList: AttoreDoc[];
  coinvolti: Related[];
  competenti: Related[];
  dataCreazione: Date;
  firmatari: AttoreDoc[];
  idAzienda: Azienda;
  idEsterno: string;
  idPersonaCreazione: Persona;
  mittenti: Related[];
  oggetto: string;
  pareratori: AttoreDoc[];
  pregresso: boolean;
  registroDocList: RegistroDoc[];
  noteVersamentoList: NoteVersamento[];
  related: Related[];
  statoVersamento: string;
  docAnnullatoList: DocAnnullato[];
  idPecMittente: Pec;
  tipologia: TipologiaDoc;
  visibilita: VisibilitaDoc;
  vistatori: AttoreDoc[];
  note: NotaDoc[];
  annullato: boolean;
  notaAnnullamento: NotaDoc[];
  notaDocumento: NotaDoc[];
  notaVersamento: NotaDoc[];
  notaFlusso: NotaDoc[];
  dataUltimoVersamento: Date;
  lottiList: Lotto[];
  docsCollegati: DocDoc[];
  dataRegistrazione: Date;

  fk_allegati: ForeignKey;
  fk_archiviDocList: ForeignKey;
  fk_attori: ForeignKey;
  fk_coinvolti: ForeignKey;
  fk_competenti: ForeignKey;
  fk_idAzienda: ForeignKey;
  fk_idPersonaCreazione: ForeignKey;
  fk_messageDocList: ForeignKey;
  fk_mittenti: ForeignKey;
  fk_registroDocList: ForeignKey;
  fk_related: ForeignKey;
  fk_versamentiList: ForeignKey;
  fk_lottiList: ForeignKey;
  version: string;

  nextSdrDateInformation = {
    dataCreazione: NextSDRDateTypes.ZonedDateTime,
    dataRegistrazione: NextSDRDateTypes.ZonedDateTime,
  };
}

export enum VisibilitaDoc {
  NORMALE = "NORMALE",
  LIMITATA = "LIMITATA",
  RISERVATO = "RISERVATO",
}
export enum TipologiaDoc {
  PROTOCOLLO_IN_USCITA = "PROTOCOLLO_IN_USCITA",
  PROTOCOLLO_IN_ENTRATA = "PROTOCOLLO_IN_ENTRATA",
  DETERMINA = "DETERMINA",
  DELIBERA = "DELIBERA",
  DOCUMENT_PEC = "DOCUMENT_PEC",
  DOCUMENT_REGISTRO = "DOCUMENT_REGISTRO",
  DOCUMENT_UTENTE = "DOCUMENT_UTENTE",
  RGPICO = "RGPICO",
  RGDETE = "RGDETE",
  RGDELI = "RGDELI",
  RACCOLTA_SEMPLICE = "RACCOLTA_SEMPLICE",
}
export enum StatoDoc {
  REDAZIONE = "REDAZIONE",
  CLASSIFICAZIONE = "CLASSIFICAZIONE",
  PARERE = "PARERE",
  VISTA = "VISTA",
  FIRMA = "FIRMA",
  UFFICIO_ATTI = "UFFICIO_ATTI",
  DG = "DG",
  DS = "DS",
  DA = "DA",
  DSC = "DSC",
  SMISTAMENTO = "SMISTAMENTO",
  SPEDIZIONE = "SPEDIZIONE",
  FINE = "FINE",
  NUMERAZIONE = "NUMERAZIONE",
  REGISTRAZIONE_PROTOCOLLO = "REGISTRAZIONE_PROTOCOLLO",
  AVVIA_SPEDIZIONI = "AVVIA_SPEDIZIONI",
  ASPETTA_SPEDIZIONI = "ASPETTA_SPEDIZIONI",
  ATTENDI_JOBS = "ATTENDI_JOBS",
  CONTROLLO_SEGRETERIA = "CONTROLLO_SEGRETERIA",
  SPEDIZIONE_MANUALE = "SPEDIZIONE_MANUALE",
  APPROVAZIONE = "APPROVAZIONE",
  PRE_ANNULLATO = "PRE_ANNULLATO",
  ANNULLATO = "ANNULLATO",
}
