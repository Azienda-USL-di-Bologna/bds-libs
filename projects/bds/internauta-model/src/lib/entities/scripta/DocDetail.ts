import { Applicazione } from "../configurazione/Applicazione";
import { NextSdrEntity, ForeignKey, NextSDRDateTypes, JsonField } from "@bds/next-sdr";
import { Azienda } from "../baborg/Azienda";
import { Persona } from "../baborg/Persona";
import { Struttura } from "../baborg/Struttura";
import { Mezzo } from "./Mezzo";
import { PermessoDoc } from "./PermessoDoc";
import { ArchivioDoc } from "./ArchivioDoc";
import { StatoVersamento } from "../versatore/Versamento";
import { Pec } from "../baborg/Pec";
import { StatoDoc, TipologiaDoc, VisibilitaDoc } from "./Doc";
import { Contatto } from "../rubrica/Contatto";
import { Firmatario } from "./Firmatario";
import { CODICI_REGISTRO } from "./Registro";
export class DocDetail implements NextSdrEntity {
  id: number;
  dataDocumento: Date;
  idAzienda: Azienda;
  idEsterno: string;
  tipologia: TipologiaDoc;
  openCommand: string;
  commandType: CommandTypeDoc;
  idApplicazione: Applicazione;
  idPersonaResponsabileProcedimento: Persona;
  idPersonaRedattrice: Persona;
  dataCreazione: Date;
  numeroProposta: number;
  annoProposta: number;
  idStrutturaRegistrazione: Struttura;
  dataRegistrazione: Date;
  numeroRegistrazione: number;
  annoRegistrazione: number;
  dataPubblicazione: Date;
  oggetto: string;
  oggettoTscol: string;
  rankingOggetto: number;
  destinatari: Destinatario[];
  destinatariTscol: string;
  rankingDestinatari: number;
  stato: StatoDoc;
  visibilita: VisibilitaDoc;
  annullato: boolean;
  protocolloEsterno: string;
  mittente: Mittente;
  mittenteTscol: string;
  rankingMittente: number;
  idContattoMittente: Contatto;
  idMezzoRicezione: Mezzo;
  idPecMittente: Pec;
  statoUfficioAtti: StatoUfficioAtti;
  idStruttureSegreteria: number[];
  sullaScrivaniaDi: PersonaUsante[];
  firmatari: FirmatarioObject[];
  idArchiviAntenati: number[];
  idArchivi: number[];
  statoUltimoVersamento: StatoVersamento;
  statoVersamentoVisto: boolean;
  dataUltimoVersamento: Date;
  versamentoForzabile: boolean;
  versamentoForzabileConcordato: boolean;
  pregresso: boolean;
  collegiSindacali: CollegioSindacaleDetail[];
  tscol: string;
  ranking: number;
  testoTscol: string;
  idPersonaFirmatariAttuali: number[];
  codiceRegistro: CODICI_REGISTRO;

  permessiDocList: PermessoDoc[];
  archiviDocList: ArchivioDoc[];

  // transient
  urlComplete: string;

  fk_idAzienda: ForeignKey;
  fk_idPersonaResponsabileProcedimento: ForeignKey;
  fk_idPersonaRedattrice: ForeignKey;
  fk_idStrutturaRegistrazione: ForeignKey;
  fk_idMezzoRicezione: ForeignKey;
  fk_idAppicazione: ForeignKey;
  fk_idFirmatario: ForeignKey;

  nextSdrDateInformation = {
    dataDocumento: NextSDRDateTypes.ZonedDateTime,
    dataCreazione: NextSDRDateTypes.ZonedDateTime,
    dataRegistrazione: NextSDRDateTypes.ZonedDateTime,
    dataPubblicazione: NextSDRDateTypes.ZonedDateTime,
  };
}

export enum CommandTypeDoc {
  ROUTING = "ROUTING",
  COMPONENT = "COMPONENT",
  URL = "URL",
}

export enum StatoUfficioAtti {
  SOSPESA = "SOSPESA",
  ELABORATA = "ELABORATA",
  DA_VALUTARE = "DA_VALUTARE",
  NON_RILEVANTE = "NON_RILEVANTE",
}
export class FirmatarioObject {
  idPersona: number;
  descrizione: string;
}
export class Destinatario {
  nome: string;
  indirizzo: string;
  tipo: string;
}

export class Mittente {
  nome: string;
  indirizzo: string;
}
export class PersonaUsante implements JsonField {
  idPersona: number;
  descrizione: string;
}
export class CollegioSindacaleDetail implements JsonField {
  idCollegioSindacale: number;
  email: string;
}

export class TipologiaRaccoltaSempliceDetail implements JsonField {
  idTipologiaRaccoltaSemplice: number;
  tipo: string;
}
/* export enum StatiVersamento {
  IN_CARICO = "IN_CARICO",
  FORZARE = "FORZARE",
  VERSARE = "VERSARE",
  AGGIORNARE = "AGGIORNARE",
  PARZIALE = "PARZIALE",
  VERSATO = "VERSATO",
  ANNULLATO = "ANNULLATO",
  IN_CARICO_CON_ERRORI = "IN_CARICO_CON_ERRORI",
  IN_CARICO_CON_ERRORI_RITENTABILI = "IN_CARICO_CON_ERRORI_RITENTABILI",
  ERRORE = "ERRORE",
  ERRORE_RITENTABILE = "ERRORE_RITENTABILE"
} */

/* export class Fascicolazione {
  nome: string;
  numerazione: string;
  idFascicoloArgo: string;
  idFascicoloRadiceArgo: string;
}

export class Classificazione {
  nome: string;
  numerazione: string;
} */

/* export class PersonaVedente implements JsonField {
  idPersona: number;
  mioDocumento: boolean;
  pienaVisibilita: boolean;
  modalitaApertura: string;
} */
