import { Applicazione } from "../../configurazione/Applicazione";
import { NextSdrEntity, ForeignKey, NextSDRDateTypes } from "@bds/next-sdr";
import { Azienda } from "../../baborg/Azienda";
import { Persona } from "../../baborg/Persona";
import { Struttura } from "../../baborg/Struttura";
import { Mezzo } from "../Mezzo";
import {
  CommandTypeDoc,
  FirmatarioObject,
  Destinatario,
  StatoUfficioAtti,
  PersonaUsante,
  CollegioSindacaleDetail,
  Mittente,
} from "../DocDetail";
import { ArchivioDoc } from "../ArchivioDoc";
import { StatoVersamento } from "../../versatore/Versamento";
import { Pec } from "../../baborg/Pec";
import { StatoDoc, TipologiaDoc, VisibilitaDoc } from "../Doc";
import { PermessoDoc } from "../PermessoDoc";
import { Contatto } from "../../rubrica/Contatto";
import { Monitoraggio } from "../Monitoraggio";
import { RaccoltaSemplice } from "../RaccoltaSemplice";
import { DocDoc } from "../DocDoc";
import { Firmatario } from "../Firmatario";
import { CODICI_REGISTRO } from "../Registro";

export class ProjectedDocDetailWithPermessoDoc implements NextSdrEntity {
  id: number;
  bitVisibilita: number;
  idPersona: Persona;
  dataDocumento: Date;
  dataDocumentoDoc: Date;
  idAzienda: Azienda;
  idAziendaDoc: Azienda;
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
  docDocList: DocDoc[];
  idRaccoltaSemplice: RaccoltaSemplice;
  monitoraggiList: Monitoraggio[];
  idPersonaFirmatariAttuali: number[];
  codiceRegistro: CODICI_REGISTRO;

  permessiDocList: PermessoDoc[];
  archiviDocList: ArchivioDoc[];

  // transient
  urlComplete: string;

  fk_idPersona: ForeignKey;
  fk_idAzienda: ForeignKey;
  fk_idPersonaResponsabileProcedimento: ForeignKey;
  fk_idPersonaRedattrice: ForeignKey;
  fk_idStrutturaRegistrazione: ForeignKey;
  fk_idMezzoRicezione: ForeignKey;
  fk_idAppicazione: ForeignKey;

  nextSdrDateInformation = {
    dataDocumento: NextSDRDateTypes.ZonedDateTime,
    dataCreazione: NextSDRDateTypes.ZonedDateTime,
    dataRegistrazione: NextSDRDateTypes.ZonedDateTime,
    dataPubblicazione: NextSDRDateTypes.ZonedDateTime,
  };
}
