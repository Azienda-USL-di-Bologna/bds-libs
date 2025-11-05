import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";

import { Azienda } from "../baborg/Azienda";
import { Persona } from "../baborg/Persona";
import { Applicazione } from "../configurazione/Applicazione";

export class Attivita implements NextSdrEntity {
  id: number;
  idAzienda: Azienda;
  idApplicazione: Applicazione;
  idPersona: Persona;
  descrizione: string;
  tipo: string;
  oggetto: string;
  aperta: boolean;
  dataInserimentoRiga: Date;
  dataUltimaModifica: Date;
  note: string;
  provenienza: string;
  dataScadenza: Date;
  priorita: number;
  oggettoEsterno: string;
  tipoOggettoEsterno: string;
  oggettoEsternoSecondario: string;
  tipoOggettoEsternoSecondario: string;
  datiAggiuntivi: any;
  allegati: any[];
  classe: string;
  data: Date;
  tags: string[];
  urls: any[];
  compiledUrls: string;
  version: string;
  nextSdrDateInformation: NextSDRDateInformation = {
    data: NextSDRDateTypes.ZonedDateTime,
    dataScdenza: NextSDRDateTypes.ZonedDateTime,
    dataInserimentoRiga: NextSDRDateTypes.ZonedDateTime,
    dataUltimaModifica: NextSDRDateTypes.ZonedDateTime,
  };
  fk_idAzienda: ForeignKey;
  fk_idPersona: ForeignKey;
  fk_idApplicazione: ForeignKey;
}
