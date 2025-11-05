import { NextSdrEntity, NextSDRDateTypes } from "@bds/next-sdr";
import { DettaglioContatto } from "../rubrica/DettaglioContatto";
import { Message } from "../shpeck/Message";
import { Mezzo } from "./Mezzo";
import { Related } from "./Related";
import { Smistamento } from "./Smistamento";

export class Spedizione implements NextSdrEntity {
  id: number;
  idRelated: Related;
  idMessage: Message;
  idMezzo: Mezzo;
  idSmistamento: Smistamento;
  idDettaglioContatto: DettaglioContatto;
  indirizzo: IndirizzoSpedizione; // nel caso il mezzo sia pec e email sara valorizzato solo il campo "completo"
  annullata: boolean;
  data: Date;
  dataInserimento: Date;
  version: string;
  nextSdrDateInformation = {
    data: NextSDRDateTypes.ZonedDateTime,
    dataInserimento: NextSDRDateTypes.ZonedDateTime,
  };
}

export class IndirizzoSpedizione {
  completo: string;
  via: string;
  civico: string;
  comune: string;
  provincia: string;
  nazione: string;
  cap: string;
}
