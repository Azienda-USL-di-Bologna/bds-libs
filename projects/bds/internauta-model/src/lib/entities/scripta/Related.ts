import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { Persona } from "../baborg/Persona";
import { Contatto } from "../rubrica/Contatto";
import { Doc } from "./Doc";
import { Spedizione } from "./Spedizione";

export class Related implements NextSdrEntity {
  id: number;
  idDoc: Doc;
  idContatto: Contatto;
  idPersonaInserente: Persona;
  tipo: TipoRelated;
  descrizione: string;
  idGruppo: Related;
  relatedList: Related[]; //relatedList per il discorso dei gruppi (sono i figli del gruppo)
  spedizioneList: Spedizione[];
  origine: OrigineRelated;
  dataInserimento: Date;
  ultimaSpedizione: Spedizione;
  version: string;
  nextSdrDateInformation: NextSDRDateInformation = {
    dataInserimento: NextSDRDateTypes.ZonedDateTime,
  };
}

export enum TipoRelated {
  A = "A",
  CC = "CC",
  MITTENTE = "MITTENTE",
}

export enum OrigineRelated {
  ESTERNO = "ESTERNO",
  INTERNO = "INTERNO",
  GRUPPO = "GRUPPO",
}
