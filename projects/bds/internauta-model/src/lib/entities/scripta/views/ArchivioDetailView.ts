import { ForeignKey, NextSDRDateTypes, NextSdrEntity } from "@bds/next-sdr";
import { Azienda } from "../../baborg/Azienda";
import { Persona } from "../../baborg/Persona";
import { Struttura } from "../../baborg/Struttura";
import { StatoArchivio, TipoArchivio } from "../Archivio";
import { Titolo } from "../../titolario/Titolo";
import { Massimario } from "../../titolario/Massimario";

export class ArchivioDetailView implements NextSdrEntity {
  id: number;
  idAzienda: Azienda;
  idArchivioPadre: ArchivioDetailView;
  dataCreazionePadre: Date;
  archiviFigliList: ArchivioDetailView[];
  idArchivioRadice: ArchivioDetailView;
  dataCreazioneRadice: Date;
  livello: number;
  stato: StatoArchivio;
  nome: string;
  numero: number;
  anno: number;
  foglia: Boolean;
  numerazioneGerarchica: string;
  dataCreazione: Date;
  idPersonaResponsabile: Persona;
  idPersonaCreazione: Persona;
  idStruttura: Struttura;
  idTitolo: Titolo;
  idMassimario: Massimario;
  idVicari: number[];
  descrizionePersonaVicarioList: string[];
  tipo: TipoArchivio;
  oggetto: string;
  oggettoTscol: string;
  rankingOggetto: number;
  tscol: string;
  ranking: number;
  dataInserimentoRiga: Date;
  version: string;
  idPersona: Persona;
  numeroSottoarchivi: number;
  conservazione: boolean;
  pregresso: boolean;
  bitAnomalie: number;
  speciale: boolean;

  fk_idAzienda: ForeignKey;
  fk_idPersona: ForeignKey;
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
