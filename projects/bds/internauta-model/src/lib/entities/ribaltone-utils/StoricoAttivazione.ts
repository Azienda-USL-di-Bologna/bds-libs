import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { Azienda } from "../baborg/Azienda";
import { Utente } from "../baborg/Utente";

export class StoricoAttivazione implements NextSdrEntity {
  id: number;
  idAzienda: Azienda;
  dataInserimentoRiga: Date;
  ribaltaInternauta: boolean;
  ribaltaArgo: boolean;
  idUtente: Utente;
  note: string;
  version: string;
  fonteRibaltone: string;
  nextSdrDateInformation: NextSDRDateInformation = {
    dataInserimentoRiga: NextSDRDateTypes.ZonedDateTime,
  };

  fk_utente: ForeignKey;
  fk_azienda: ForeignKey;
}
