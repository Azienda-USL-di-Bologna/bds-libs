import { Utente } from "./Utente";
import { Struttura } from "./Struttura";
import { AfferenzaStruttura } from "./AfferenzaStruttura";
import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { DettaglioContatto } from "../rubrica/DettaglioContatto";
import { FonteAggiuntaAppartenente } from "../ribaltone-dati/FonteAggiuntaAppartenente";

export class UtenteStruttura implements NextSdrEntity {
  id: number;
  fk_idUtente: ForeignKey;
  fk_idStruttura: ForeignKey;
  fk_permessoSet: ForeignKey;
  fk_idAfferenzaStruttura: ForeignKey;
  fk_idStrutturaVeicolante: ForeignKey;

  idUtente: Utente;
  idStruttura: Struttura;
  idAfferenzaStruttura: AfferenzaStruttura;
  idStrutturaVeicolante: Struttura;
  idDettaglioContatto: DettaglioContatto;
  version: string;

  idFonteAggiuntaAppartenente: number;
  idFonteAggiuntaAppartenenteExpand: FonteAggiuntaAppartenente;
  attivoDal: Date;
  attivoAl: Date;
  attivo: boolean;

  responsabile: boolean;

  nextSdrDateInformation: NextSDRDateInformation = {
    attivoAl: NextSDRDateTypes.ZonedDateTime,
    attivoDal: NextSDRDateTypes.ZonedDateTime,
  };
}
