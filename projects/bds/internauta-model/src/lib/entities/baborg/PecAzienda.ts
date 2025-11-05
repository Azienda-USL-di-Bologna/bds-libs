import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { Azienda } from "./Azienda";
import { Pec } from "./Pec";

export class PecAzienda implements NextSdrEntity {
  id: number;
  dataInserimentoRiga: Date;
  fk_idPec: ForeignKey;
  fk_idAzienda: ForeignKey;
  idAzienda: Azienda;
  idPec: Pec;
  version: string;
  nextSdrDateInformation: NextSDRDateInformation = {
    dataInserimentoRiga: NextSDRDateTypes.ZonedDateTime,
  };
}
