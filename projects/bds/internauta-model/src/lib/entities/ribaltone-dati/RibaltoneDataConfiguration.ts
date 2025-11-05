import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { Azienda } from "../baborg/Azienda";
import { Utente } from "../baborg/Utente";

export class RibaltoneDataConfiguration implements NextSdrEntity {
  id: string;
  fonte: string;
  cacheOperationToDo: string;
  specifiche: any;

  nextSdrDateInformation: NextSDRDateInformation = {
    dataInserimentoRiga: NextSDRDateTypes.ZonedDateTime,
    dataUltimaModifica: NextSDRDateTypes.ZonedDateTime,
  };
}
