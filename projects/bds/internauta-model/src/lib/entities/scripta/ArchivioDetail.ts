import { NextSdrEntity, ForeignKey, NextSDRDateTypes } from "@bds/next-sdr";
import { Azienda } from "../baborg/Azienda";
import { Persona } from "../baborg/Persona";
import { Struttura } from "../baborg/Struttura";
import { PermessoEntitaStoredProcedure } from "../transient/PermessoEntitaStoredProcedure";
import { StatoArchivio, TipoArchivio } from "./Archivio";

import { Titolo } from "../titolario/Titolo";
import { Massimario } from "../titolario/Massimario";

export class ArchivioDetail implements NextSdrEntity {
  id: number;
  idAzienda: Azienda;
  idArchivioPadre: ArchivioDetail;
  dataCreazionePadre: Date;
  archiviFigliList: ArchivioDetail[];
  idArchivioRadice: ArchivioDetail;
  dataCreazioneRadice: Date;
  stato: StatoArchivio;
  livello: number;
  numero: number;
  anno: number;
  anniTenuta: number;
  foglia: Boolean;
  permessi: PermessoEntitaStoredProcedure[];
  numerazioneGerarchica: string;
  dataCreazione: Date;
  idPersonaResponsabile: Persona;
  idPersonaCreazione: Persona;
  idStruttura: Struttura;
  idTitolo: Titolo;
  idMassimario: Massimario;
  tipo: TipoArchivio;
  oggetto: string;
  oggettoTscol: string;
  rankingOggetto: number;
  tscol: string;
  isArchivioNero: boolean;
  ranking: number;
  dataInserimentoRiga: Date;
  idVicari: number[];
  descrizionePersonaVicarioList: string[];
  version: string;
  riservato: boolean;
  numeroSottoarchivi: number;
  pregresso: boolean;
  bitAnomalie: number;
  speciale: boolean;

  fk_idAzienda: ForeignKey;
  fk_idPersonaResponsabile: ForeignKey;
  fk_idPersonaCreazione: ForeignKey;
  fk_idStruttura: ForeignKey;
  fk_idArchivioPadre: ForeignKey;
  fk_idArchivioRadice: ForeignKey;
  fk_idTitolo: ForeignKey;
  fk_idMassimario: ForeignKey;

  nextSdrDateInformation = {
    dataCreazione: NextSDRDateTypes.ZonedDateTime,
    dataCreazionePadre: NextSDRDateTypes.ZonedDateTime,
    dataCreazioneRadice: NextSDRDateTypes.ZonedDateTime,
    dataInserimentoRiga: NextSDRDateTypes.ZonedDateTime,
  };
}

export enum AnomaliaArchivioDetail {
  RESPONSABILE_DISATTIVO = "RESPONSABILE_DISATTIVO",
  VICARI_ATTIVI_NON_PRESENTI = "VICARI_ATTIVI_NON_PRESENTI",
  INCOERENZA_STRUTTURA = "INCOERENZA_STRUTTURA",
  CHIUSI_INVISIBILI = "CHIUSI_INVISIBILI",
}

export enum DecimaleAnomaliaArchivioDetail {
  RESPONSABILE_DISATTIVO = 1,
  VICARI_ATTIVI_NON_PRESENTI = 2,
  INCOERENZA_STRUTTURA = 4,
  CHIUSI_INVISIBILI = 8,
}
