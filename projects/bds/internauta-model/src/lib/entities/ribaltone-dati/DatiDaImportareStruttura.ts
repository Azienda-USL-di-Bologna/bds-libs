import { NextSdrEntity, NextSDRDateInformation } from "@bds/next-sdr";

export class DatiDaImportareStruttura implements NextSdrEntity {
  id?: number;
  idCasella?: number;
  idPadre?: number;
  descrizione?: string;
  tipoLegame?: string;
  codiceEnte?: string;
  idAzienda?: number;
  codiceAzienda?: string;
  version?: string;

  nextSdrDateInformation: NextSDRDateInformation = {};
}
