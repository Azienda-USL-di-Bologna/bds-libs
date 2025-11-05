import { ForeignKey, NextSDRDateTypes, NextSdrEntity } from "@bds/next-sdr";
import { AttoreDoc } from "./AttoreDoc";
import { TramiteFirma } from "../configurazione/FirmePersona";
import { Persona } from "../baborg/Persona";
import { Doc } from "./Doc";

export class Firmatario implements NextSdrEntity {
  id: number;
  idAttore: AttoreDoc;
  idPersona: Persona;
  idDoc: Doc;
  tsFirma: Date;
  private _stato: StatiFirmatario;
  documentoVisto: boolean;
  private _tipologiaFirma: TipologiaFirma;
  metadatiFirma: string;
  private _mezzoFirmaUsato: TramiteFirma;

  fk_attore: ForeignKey;
  fk_persona: ForeignKey;
  fk_doc: ForeignKey;

  nextSdrDateInformation = {
    tsFirma: NextSDRDateTypes.ZonedDateTime,
  };

  public get tipologiaFirma(): TipologiaFirma {
    return this._tipologiaFirma;
  }
  public set tipologiaFirma(value: string) {
    this._tipologiaFirma = TipologiaFirma[value];
  }
  public get stato(): StatiFirmatario {
    return this._stato;
  }
  public set stato(value: string) {
    this._stato = StatiFirmatario[value];
  }

  public get mezzoFirmaUsato(): TramiteFirma {
    return this._mezzoFirmaUsato;
  }
  public set mezzoFirmaUsato(value: string) {
    this._mezzoFirmaUsato = TramiteFirma[value];
  }
}

export enum StatiFirmatario {
  NON_IN_FIRMA = "NON_IN_FIRMA",
  IN_FIRMA = "IN_FIRMA",
  AGGIUNTO_AL_FIRMONE = "AGGIUNTO_AL_FIRMONE",
  IN_LAVORAZIONE = "IN_LAVORAZIONE",
  FIRMATO = "FIRMATO",
  IN_ERRORE = "IN_ERRORE",
}
export enum TipologiaFirma {
  PADES = "PADES",
  CADES = "CADES",
  XADES = "XADES",
}
