import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { Struttura } from "./Struttura";

export class StoricoRelazione implements NextSdrEntity {
  id: number;
  idStrutturaPadre: Struttura;
  idStrutturaFiglia: Struttura;
  attivaDal: Date;
  attivaAl: Date;
  version: string;

  fk_idStrutturaPadre: ForeignKey;
  fk_idStrutturaFiglia: ForeignKey;
  nextSdrDateInformation: NextSDRDateInformation = {
    attivaAl: NextSDRDateTypes.ZonedDateTime,
    attivaDal: NextSDRDateTypes.ZonedDateTime,
  };
}
