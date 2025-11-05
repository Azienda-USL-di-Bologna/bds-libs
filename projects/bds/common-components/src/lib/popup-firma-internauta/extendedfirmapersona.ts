import { FirmePersona } from "@bds/internauta-model";

export class ExtendedFirmePersona extends FirmePersona {
  private _descrizione: string;

  constructor() {
    super();
  }
  get descrizione(): string {
    return this._descrizione;
  }

  set descrizione(value: string) {
    this._descrizione = value;
  }
}
