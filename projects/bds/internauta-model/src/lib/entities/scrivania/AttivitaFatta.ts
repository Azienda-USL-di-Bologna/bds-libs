import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { Azienda } from "../baborg/Azienda";
import { Applicazione } from "../configurazione/Applicazione";

export class AttivitaFatta implements NextSdrEntity {
  id: number;
  idAzienda: Azienda;
  idApplicazione: Applicazione;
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
  oggettoEsterno: number;
  tipoOggettoEsterno: string;
  oggettoEsternoSecondario: number;
  tipoOggettoEsternoSecondario: string;
  datiAggiuntivi: any;
  allegati: any[];
  classe: string;
  data: Date;
  tags: string[];
  urls: string;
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
