import { NextSdrEntity, ForeignKey } from "@bds/next-sdr";
import { Azienda } from "../baborg/Azienda";
import { Persona } from "../baborg/Persona";
import { Struttura } from "../baborg/Struttura";
import { Archivio } from "../scripta/Archivio";
import { ImportazioneDocumento } from "./ImportazioneDocumento";

export class SessioneImportazione implements NextSdrEntity {
  id: number;
  nome: string;
  tipologia: string;
  idAzienda: Azienda;
  idStrutturaDefault: Struttura;
  idArchivioDefault: Archivio;
  separatore: string;
  idPersonaVicarioDefault: Persona;
  idRepoCsv: string;

  importazioneDocumentoList: ImportazioneDocumento[];

  fk_idAzienda: ForeignKey;
  fk_idStrutturaDefault: ForeignKey;
  fk_idPersonaVicarioDefault: ForeignKey;
  fk_idArchivioDefault: ForeignKey;

  nextSdrDateInformation = {};
  version: string;
}
