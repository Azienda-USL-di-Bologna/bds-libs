import { NextSDRDateInformation, NextSDRDateTypes, NextSdrEntity } from "@bds/next-sdr";

export class FonteAggiuntaAppartenente implements NextSdrEntity {
  id: number;
  codiceEnte: string;
  codiceMatricola: string;
  cognome: string;
  nome: string;
  codiceFiscale: string;
  idCasella: number;
  idAzienda: number;
  datain: Date;
  datafi: Date;
  tipoAppartenenza: string;
  username: string;
  //dataAssunzione: string;
  //dataDimissione: string;
  responsabile: boolean;
  codiceAzienda: string;
  version: string;
  provenienza: ProvenienzaFonteAggiunta;

  nextSdrDateInformation: NextSDRDateInformation = {
    datain: NextSDRDateTypes.ZonedDateTime,
    datafi: NextSDRDateTypes.ZonedDateTime,
  };
}

export enum ProvenienzaFonteAggiunta {
  ORGANIGRAMMA = "ORGANIGRAMMA",
  MATRICE_PERMESSI = "MATRICE_PERMESSI",
}
