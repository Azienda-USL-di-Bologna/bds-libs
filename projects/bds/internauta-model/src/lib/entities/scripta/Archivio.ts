import { NextSdrEntity, ForeignKey, NextSDRDateTypes } from "@bds/next-sdr";
import { Azienda } from "../baborg/Azienda";
import { PermessoEntitaStoredProcedure } from "../transient/PermessoEntitaStoredProcedure";
import { AttoreArchivio } from "./AttoreArchivio";
import { PermessoArchivio } from "./PermessoArchivio";
import { Titolo } from "../titolario/Titolo";
import { Massimario } from "../titolario/Massimario";

export class Archivio implements NextSdrEntity {
  id: number;
  idAzienda: Azienda;
  idArchivioPadre: Archivio;
  archiviFigliList: Archivio[];
  idArchivioRadice: Archivio;
  stato: StatoArchivio;
  livello: number;
  numero: number;
  anno: number;
  foglia: Boolean;
  dataCreazione: Date;
  idArchivioPrecedente: Archivio;
  idTitolo: Titolo;
  idMassimario: Massimario;
  idArchivioArgo: string;
  tipo: TipoArchivio;
  oggetto: string;
  dataInserimentoRiga: Date;
  version: string;
  isArchivioNero: boolean;
  numerazioneGerarchica: string;
  attoriList: AttoreArchivio[];
  riservato: boolean;
  permessi: PermessoEntitaStoredProcedure[];
  note: string;
  anniTenuta: number;
  numeroSottoarchivi: number;
  permessiEspliciti: PermessoArchivio[];
  pregresso: boolean;
  speciale: boolean;
  fk_idAzienda: ForeignKey;
  fk_idArchivioPrecedente: ForeignKey;
  fk_idArchivioPadre: ForeignKey;
  fk_idArchivioRadice: ForeignKey;
  fk_idTitolo: ForeignKey;
  fk_idMassimario: ForeignKey;
  nextSdrDateInformation = {
    dataCreazione: NextSDRDateTypes.ZonedDateTime,
    dataInserimentoRiga: NextSDRDateTypes.ZonedDateTime,
  };
}

export enum TipoArchivio {
  AFFARE = "AFFARE",
  PROCEDIMENTO = "PROCEDIMENTO",
  ATTIVITA = "ATTIVITA",
  SOGGETTO_FISICO = "SOGGETTO_FISICO",
  SOGGETTO_GIURIDICO = "SOGGETTO_GIURIDICO",
  ATTI_AZIENDA = "ATTI_AZIENDA",
  REGISTRI = "REGISTRI",
  REGISTRO_GIORNALIERO_PROTOCOLLI = "REGISTRO_GIORNALIERO_PROTOCOLLI",
  REGISTRO_GIORNALIERO_DETERMINE = "REGISTRO_GIORNALIERO_DETERMINE",
  REGISTRO_GIORNALIERO_DELIBERE = "REGISTRO_GIORNALIERO_DELIBERE",
  REGISTRI_ANNUALI = "REGISTRI_ANNUALI",
  DETERMINE = "DETERMINE",
  DELIBERE = "DELIBERE",
  RACCOLTE_SEMPLICI = "RACCOLTE_SEMPLICI",
}

export enum StatoArchivio {
  BOZZA = "BOZZA",
  APERTO = "APERTO",
  PRECHIUSO = "PRECHIUSO",
  CHIUSO = "CHIUSO",
}
