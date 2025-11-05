import { ForeignKey, NextSDRDateTypes, NextSdrEntity } from "@bds/next-sdr";
import { TipologiaFirma } from "./Firmatario";
import { Allegato, TipoDettaglioAllegato } from "./Allegato";
import { AttoreDoc } from "./AttoreDoc";
import { Persona } from "../baborg/Persona";
import { TramiteFirma } from "../configurazione/FirmePersona";

export class FirmatarioAllegato implements NextSdrEntity {
  id: number;
  idAllegato: Allegato;
  idAttore: AttoreDoc;
  idPersonaInserente: Persona;
  tsFirma: Date;
  private _tipologiaFirma: TipologiaFirma;
  metadatiFirma: string;
  private _mezzoFirmaUsato: TramiteFirma;
  dataInserimento: Date;
  firmato: boolean;
  tipoDettaglioFirmato: TipoDettaglioAllegato;

  fk_attore: ForeignKey;
  fk_persona: ForeignKey;
  fk_allegato: ForeignKey;

  nextSdrDateInformation = {
    tsFirma: NextSDRDateTypes.ZonedDateTime,
    dataInserimento: NextSDRDateTypes.ZonedDateTime,
  };

  public get tipologiaFirma(): TipologiaFirma {
    return this._tipologiaFirma;
  }
  public set tipologiaFirma(value: string) {
    this._tipologiaFirma = TipologiaFirma[value];
  }

  public get mezzoFirmaUsato(): TramiteFirma {
    return this._mezzoFirmaUsato;
  }
  public set mezzoFirmaUsato(value: string) {
    this._mezzoFirmaUsato = TramiteFirma[value];
  }
}
