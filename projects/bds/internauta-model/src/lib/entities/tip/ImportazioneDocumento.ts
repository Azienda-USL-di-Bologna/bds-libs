import { ForeignKey, NextSdrEntity } from "@bds/next-sdr";
import { SessioneImportazione } from "./SessioneImportazione";

export class ImportazioneDocumento implements NextSdrEntity {
  id: number;
  idSessioneImportazione: SessioneImportazione;
  registro: string;
  numero: string;
  anno: string;
  oggetto: string;
  dataRegistrazione: string;
  dataArrivo: string;
  dataAdozione: string;
  destinatariInterni: string;
  destinatariInterniA: string;
  destinatariInterniCc: string;
  indirizziDestinatariPrincipali: string;
  destinatariPrincipali: string;
  descrizioneIndirizziPrincipali: string;
  indirizziAltriDestinatari: string;
  altriDestinatari: string;
  descrizioneAltriIndirizzi: string;
  indirizziDestinatariEsterni: string;
  nomiDestinatariEsterni: string;
  adottatoDa: string;
  direttoreGenerale: string;
  vicarioDirettoreGenerale: string;
  direttoreSanitario: string;
  direttoreAmministrativo: string;
  direttoreScientifico: string;
  propostoDa: string;
  proponente: string;
  protocollatoDa: string;
  protocolloEsterno: string;
  dataProtocolloEsterno: string;
  pecMittente: string;
  indirizzoMittente: string;
  mittente: string;
  mezzo: string;
  firmatari: string;
  firmatario: string;
  pareri: string;
  redattore: string;
  visto: string;
  fascicolazione: string;
  classificazione: string;
  visibilitaLimitata: string;
  riservato: string;
  allegati: string;
  annotazioni: string;
  numeroPubblicazione: string;
  dataInizio: string;
  dataFine: string;
  annoPubblicazione: string;
  dataEsecutivita: string;
  controlloRegionale: string;
  conservato: string;
  collegamentoPrecedente: string;
  note: string;
  annullato: string;
  noteAnnullamento: string;
  dataAnnullamento: string;
  dataInvioConservazione: string;
  strutturaVisibilita: string;
  errori: any;
  idFascicoloPregresso: string;
  idRepoCsv: string;
  tscol: string;
  rankingTscol: number;
  stato: StatoImportazioneDocumento;
  version: string;

  fk_idSessioneImportazione: ForeignKey;

  nextSdrDateInformation = {};
}

export enum StatoImportazioneDocumento {
  IMPORTARE = "IMPORTARE",
  IMPORTATO = "IMPORTATO",
  GIA_IMPORTATO = "GIA_IMPORTATO",
  ERRORE_VALIDAZIONE = "ERRORE_VALIDAZIONE",
  ERRORE_IMPORTAZIONE = "ERRORE_IMPORTAZIONE",
  ANOMALIA_IMPORTAZIONE = "ANOMALIA_IMPORTAZIONE",
  ANOMALIA_VALIDAZIONE = "ANOMALIA_VALIDAZIONE",
  VALIDARE = "VALIDARE",
}
