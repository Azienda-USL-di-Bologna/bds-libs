import { ImportazioneDocumento, StatoImportazioneDocumento } from "@bds/internauta-model";
import { allColumns, StatoTraduzioneVisualizzazione } from "./tip-constants";

export class ExtendedImportazioneDocumento extends ImportazioneDocumento {
  private _statoVisualizzazione: string;
  private _bodyClasses: { [col: string]: string[] };
  private _bodyTooltip: { [col: string]: string };

  constructor() {
    super();
  }

  public get statoVisualizzazione(): string {
    return this._statoVisualizzazione;
  }

  public set statoVisualizzazione(stato: string) {
    this._statoVisualizzazione = "";
    if (stato) {
      if (StatoTraduzioneVisualizzazione.find((e) => e.value === stato))
        this._statoVisualizzazione = StatoTraduzioneVisualizzazione.find((e) => e.value === stato).nome;
    }
  }

  public get bodyClasses(): any {
    return this._bodyClasses;
  }

  public set bodyClasses(segnaposto: any) {
    this._bodyClasses = {};
    for (const key in this) {
      let classe: string = "";
      if (
        [
          StatoImportazioneDocumento.IMPORTATO,
          StatoImportazioneDocumento.GIA_IMPORTATO,
          StatoImportazioneDocumento.ERRORE_IMPORTAZIONE,
          StatoImportazioneDocumento.ANOMALIA_IMPORTAZIONE,
        ].includes(this.stato)
      ) {
        if (this.errori && this.errori[key]?.importazione) {
          if (this.errori[key].importazione.error) {
            classe = "error";
          } else if (this.errori[key].importazione.warning) {
            classe = "warning";
          } else if (this.errori[key].importazione.info) {
            classe = "info";
          }
        }
      } else if (
        [
          StatoImportazioneDocumento.VALIDARE,
          StatoImportazioneDocumento.IMPORTARE,
          StatoImportazioneDocumento.ERRORE_VALIDAZIONE,
          StatoImportazioneDocumento.ANOMALIA_VALIDAZIONE,
        ].includes(this.stato)
      ) {
        if (this.errori && this.errori[key]?.validazione) {
          if (this.errori[key].validazione.error) {
            classe = "error";
          } else if (this.errori[key].validazione.warning) {
            classe = "warning";
          } else if (this.errori[key].validazione.info) {
            classe = "info";
          }
        }
      }
      const defautlColumnClasses = allColumns.find((c) => c.field === key)?.bodyClass || [];
      this._bodyClasses[key] = [classe, ...defautlColumnClasses];
    }
    //aggiungo altre classi per il campo stato
    let erroreGrave: string = "";
    switch (this.stato) {
      case StatoImportazioneDocumento.ERRORE_VALIDAZIONE:
      case StatoImportazioneDocumento.ERRORE_IMPORTAZIONE:
        erroreGrave = "error";
        break;
      case StatoImportazioneDocumento.ANOMALIA_IMPORTAZIONE:
      case StatoImportazioneDocumento.GIA_IMPORTATO:
      case StatoImportazioneDocumento.ANOMALIA_VALIDAZIONE:
        erroreGrave = "warning";
        break;
      case StatoImportazioneDocumento.VALIDARE:
      case StatoImportazioneDocumento.IMPORTARE:
        erroreGrave = "info";
        break;
      case StatoImportazioneDocumento.IMPORTATO:
        erroreGrave = "importato";
        break;
    }

    this._bodyClasses["stato"] = [erroreGrave, ...this._bodyClasses["stato"]];
  }

  public get bodyTooltip(): any {
    return this._bodyTooltip;
  }

  public set bodyTooltip(segnaposto: any) {
    this._bodyTooltip = {};
    for (const key in this) {
      let classe: string = "";
      if (
        [
          StatoImportazioneDocumento.IMPORTATO,
          StatoImportazioneDocumento.GIA_IMPORTATO,
          StatoImportazioneDocumento.ERRORE_IMPORTAZIONE,
          StatoImportazioneDocumento.ANOMALIA_IMPORTAZIONE,
        ].includes(this.stato)
      ) {
        if (this.errori && this.errori[key]?.importazione) {
          if (this.errori[key].importazione.error) {
            this._bodyTooltip[key] = this.errori[key].importazione.error;
          } else if (this.errori[key].importazione.warning) {
            this._bodyTooltip[key] = this.errori[key].importazione.warning;
          } else if (this.errori[key].importazione.info) {
            this._bodyTooltip[key] = this.errori[key].importazione.info;
          }
        }
      } else if (
        [
          StatoImportazioneDocumento.VALIDARE,
          StatoImportazioneDocumento.IMPORTARE,
          StatoImportazioneDocumento.ERRORE_VALIDAZIONE,
          StatoImportazioneDocumento.ANOMALIA_VALIDAZIONE,
        ].includes(this.stato)
      ) {
        if (this.errori && this.errori[key]?.validazione) {
          if (this.errori[key].validazione.error) {
            this._bodyTooltip[key] = this.errori[key].validazione.error;
          } else if (this.errori[key].validazione.warning) {
            this._bodyTooltip[key] = this.errori[key].validazione.warning;
          } else if (this.errori[key].validazione.info) {
            this._bodyTooltip[key] = this.errori[key].validazione.info;
          }
        }
      }
    }
  }
}
