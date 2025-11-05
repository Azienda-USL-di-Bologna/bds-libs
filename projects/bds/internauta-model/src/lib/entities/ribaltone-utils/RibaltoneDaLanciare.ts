import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { Azienda } from "../baborg/Azienda";
import { Utente } from "../baborg/Utente";

export class RibaltoneDaLanciare implements NextSdrEntity {
  id: number;
  codiceAzienda: string;
  email: string;
  stato: string;
  dataInserimentoRiga: Date;
  dataUltimaModifica: Date;
  idUtente: Utente;
  idAzienda: Azienda;
  note: string;
  strutture_spostate: boolean;
  trasforma: boolean;
  ribaltaInternauta: boolean;
  ribaltaArgo: boolean;
  ribaltaRubriche: boolean;
  log: string;
  version: string;
  trasformato: boolean;
  ribaltatoInternauta: boolean;
  ribaltatoArgo: boolean;
  fonteRibaltone: string;
  gruAperto: boolean;
  nextSdrDateInformation: NextSDRDateInformation = {
    dataInserimentoRiga: NextSDRDateTypes.ZonedDateTime,
    dataUltimaModifica: NextSDRDateTypes.ZonedDateTime,
  };

  fk_utente: ForeignKey;
  fk_azienda: ForeignKey;
}
