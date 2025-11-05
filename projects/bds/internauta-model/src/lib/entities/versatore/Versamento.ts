import { ForeignKey, NextSDRDateInformation, NextSDRDateTypes, NextSdrEntity } from "@bds/next-sdr";
import { Persona } from "../baborg/Persona";
import { Archivio } from "../scripta/Archivio";
import { Doc } from "../scripta/Doc";
import { SessioneVersamento } from "./SessioneVersamento";

export class Versamento implements NextSdrEntity {
  id: number;
  idDoc: Doc;
  idSessioneVersamento: SessioneVersamento;
  data: Date;
  stato: StatoVersamento;
  metadatiVersati: string;
  rapporto: string;
  codiceErrore: string;
  descrizioneErrore: string;
  idPersonaForzatura: Persona;
  dataForzatura: Date;
  dataInserimento: Date;
  version: string;
  idArchivio: Archivio;
  ignora: boolean;
  idVersamentoRitentato: Versamento;
  forzabile: boolean;
  forzabileConcordato: boolean;

  fk_idDoc: ForeignKey;
  fk_idSessioneVersamento: ForeignKey;
  fk_idPersonaForzatura: ForeignKey;
  fk_idArchivio: ForeignKey;
  fk_idVersamentoRitentato: ForeignKey;

  nextSdrDateInformation: NextSDRDateInformation = {
    data: NextSDRDateTypes.ZonedDateTime,
    dataForzatura: NextSDRDateTypes.ZonedDateTime,
    dataInserimento: NextSDRDateTypes.ZonedDateTime,
  };
}

export enum StatoVersamento {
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
  ERRORE_RITENTABILE = "ERRORE_RITENTABILE",
  VERSATO_CON_INTERVENTO_MANUALE = "VERSATO_CON_INTERVENTO_MANUALE"
}
