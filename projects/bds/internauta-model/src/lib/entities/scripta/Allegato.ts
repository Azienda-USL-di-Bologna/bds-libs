import { NextSDRDateInformation, NextSDRDateTypes, NextSdrEntity } from "@bds/next-sdr";
import { VersamentoAllegato } from "../versatore/VersamentoAllegato";
import { Doc } from "./Doc";
import { FirmatarioAllegato } from "./FirmatarioAllegato";

export class Allegato implements NextSdrEntity {
  id: number;
  idDoc: Doc;
  idAllegatoPadre: Allegato;
  allegatiFigliList: Allegato[];
  //dettagliAllegatiList: DettaglioAllegato[];
  nome: string;
  tipo: TipoAllegato;
  sottotipo: SottotipoAllegato;
  principale: boolean;
  sottoHaPrincipale: boolean;
  ordinale: number;
  firmato: boolean;
  estraibile: boolean;
  dataInserimento: Date;
  dataCreazione: Date;
  versamentiAllegatiList: VersamentoAllegato[];
  version: string;
  dettagli: { [key in TipoDettaglioAllegatoKeys]?: DettaglioAllegato };
  firmatariAllegatoList: FirmatarioAllegato[];

  visibilita: VisibilitaAllegato;
  idAllegatoEstratto: Allegato;
  allegatoOrigineEstrazione: Allegato;

  // Creato con projection custom
  versamentoAllegato: VersamentoAllegato;

  nextSdrDateInformation: NextSDRDateInformation = {
    dataCreazione: NextSDRDateTypes.ZonedDateTime,
    dataInserimento: NextSDRDateTypes.ZonedDateTime,
  };
}

export enum TipoAllegato {
  ALLEGATO = "ALLEGATO",
  LETTERA = "LETTERA",
  FRONTESPIZIO = "FRONTESPIZIO",
  STAMPA_UNICA = "STAMPA_UNICA",
  FASCICOLATO = "FASCICOLATO",
  STAMPA_UNICA_OMISSIS = "STAMPA_UNICA_OMISSIS",
  LETTERA_OMISSIS = "LETTERA_OMISSIS",
}

export enum SottotipoAllegato {
  LEGGE190 = "LEGGE190",
}

export enum TipoDettaglioAllegato {
  ORIGINALE = "ORIGINALE",
  CONVERTITO = "CONVERTITO",
  SEGNAPOSTO = "SEGNAPOSTO",
  ORIGINALE_FIRMATO = "ORIGINALE_FIRMATO",
  ORIGINALE_FIRMATO_P7M = "ORIGINALE_FIRMATO_P7M",
  CONVERTITO_FIRMATO = "CONVERTITO_FIRMATO",
  CONVERTITO_FIRMATO_P7M = "CONVERTITO_FIRMATO_P7M",
}

export enum TipoDettaglioAllegatoKeys {
  originale = "originale",
  convertito = "convertito",
  segnaposto = "segnaposto",
  originaleFirmato = "originaleFirmato",
  convertitoFirmato = "convertitoFirmato",
  originaleFirmatoP7m = "originaleFirmatoP7m",
  convertitoFirmatoP7m = "convertitoFirmatoP7m",
}

export enum VisibilitaAllegato {
  NORMALE = "NORMALE",
  LIMITATA = "LIMITATA",
  PROTETTA = "PROTETTA",
}

export class DettaglioAllegato {
  idRepository: string;
  nome: string;
  estensione: string;
  dimensioneByte: number;
  mimeType: string;
  hashMd5: string;
  hashSha256: string;
  dataCreazione: Date;
}
