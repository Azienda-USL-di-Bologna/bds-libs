import { NextSdrEntity, ForeignKey, NextSDRDateInformation } from "@bds/next-sdr";
import { Contatto } from "./Contatto";
import { GruppiContatti } from "./GruppiContatti";
import { Indirizzo } from "./Indirizzo";
import { Email } from "./Email";
import { Telefono } from "./Telefono";
import { UtenteStruttura } from "../baborg/UtenteStruttura";

export class DettaglioContatto implements NextSdrEntity {
  id: number;
  principale: boolean;
  descrizione: string;
  version: string;
  idContatto: Contatto;
  tipo: string;
  eliminato: boolean;
  domicilioDigitale: boolean;
  tscol: string;
  nextSdrDateInformation: NextSDRDateInformation = {};
  telefono: Telefono;
  email: Email;
  indirizzo: Indirizzo;
  gruppiDelDettaglioList: GruppiContatti[];
  utenteStruttura: UtenteStruttura;

  fk_idContatto: ForeignKey;
  fk_gruppiDelDettaglioList: ForeignKey;
  fk_telefonoList: ForeignKey;
  fk_emailList: ForeignKey;
  fk_indirizziList: ForeignKey;
  // serve solo per destinatario estemporaneo
  mezzo: string;
}

export enum TipoDettaglio {
  UTENTE_STRUTTURA = "UTENTE_STRUTTURA",
  STRUTTURA = "STRUTTURA",
  EMAIL = "EMAIL",
  TELEFONO = "TELEFONO",
  INDIRIZZO_FISICO = "INDIRIZZO_FISICO",
}
