import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { Struttura } from "./Struttura";

export class StrutturaUnificata implements NextSdrEntity {
  id: number;
  idStrutturaSorgente: Struttura;
  idStrutturaDestinazione: Struttura;
  tipoOperazione: string;
  dataAttivazione: Date;
  dataDisattivazione: Date;
  dataAccensioneAttivazione: Date;
  dataInserimentoRiga: Date;
  version: string;

  fk_idStrutturaSorgente: ForeignKey;
  fk_idStrutturaDestinazione: ForeignKey;

  nextSdrDateInformation: NextSDRDateInformation = {
    dataAttivazione: NextSDRDateTypes.ZonedDateTime,
    dataDisattivazione: NextSDRDateTypes.ZonedDateTime,
    dataAccensioneAttivazione: NextSDRDateTypes.ZonedDateTime,
    dataInserimentoRiga: NextSDRDateTypes.ZonedDateTime,
  };
}
