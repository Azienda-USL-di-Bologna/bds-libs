import { Versamento } from "@bds/internauta-model";

export class VersamentoExtended extends Versamento {
  private _erroreVisualizzazione: string;

  get erroreVisualizzazione() {
    return this._erroreVisualizzazione;
  }

  set erroreVisualizzazione(erroreVisualizzazione: string) {
    this._erroreVisualizzazione = erroreVisualizzazione;
  }
}
