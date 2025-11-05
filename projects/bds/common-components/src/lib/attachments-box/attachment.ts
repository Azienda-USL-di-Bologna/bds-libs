import { Allegato } from "@bds/internauta-model";
import { MenuItem } from "primeng/api";

export class Attachment extends Allegato {
  protected _downloadOptions: MenuItem[];
  protected _showPreviewWithOrginal: boolean;
  protected _erroreVersamentoVisualizzazione: string;
  protected _statoFirmaUtente: StatoFirmaUtente;
  protected _showCoccarda: boolean;
  protected _infoFirmatari: any;
  protected _eliminabile: boolean;

  public get downloadOptions() {
    return this._downloadOptions;
  }

  public set downloadOptions(downloadOptions: MenuItem[]) {
    this._downloadOptions = downloadOptions;
  }

  public get showPreviewWithOrginal() {
    return this._showPreviewWithOrginal;
  }

  public set showPreviewWithOrginal(showPreviewWithOrginal: boolean) {
    this._showPreviewWithOrginal = showPreviewWithOrginal;
  }

  public get erroreVersamentoVisualizzazione() {
    return this._erroreVersamentoVisualizzazione;
  }

  public set erroreVersamentoVisualizzazione(erroreVersamentoVisualizzazione: string) {
    this._erroreVersamentoVisualizzazione = erroreVersamentoVisualizzazione;
  }

  public get statoFirmaUtente() {
    return this._statoFirmaUtente;
  }

  public set statoFirmaUtente(statoFirmaUtente: StatoFirmaUtente) {
    this._statoFirmaUtente = statoFirmaUtente;
  }

  public get showCoccarda() {
    return this._showCoccarda;
  }

  public set showCoccarda(showCoccarda: boolean) {
    this._showCoccarda = showCoccarda;
  }

  public get infoFirmatari() {
    return this._infoFirmatari;
  }

  public set infoFirmatari(idPersonaLoggedUser: any) {
    if (!this.firmatariAllegatoList || this.firmatariAllegatoList.length === 0) {
      this._infoFirmatari = {
        noFirmatari: true,
      };
    } else {
      const loggedUserDeveFirmare = this.firmatariAllegatoList?.some((firmatario) => {
        if (!firmatario?.idAttore?.idPersona?.id) {
          console.warn("DEBUG: Missing nested properties in firmatario", {
            firmatario,
            hasIdAttore: !!firmatario?.idAttore,
            hasIdPersona: !!firmatario?.idAttore?.idPersona,
            hasId: !!firmatario?.idAttore?.idPersona?.id,
          });
          return false;
        }
        return firmatario.idAttore.idPersona.id === idPersonaLoggedUser && !firmatario.firmato;
      });
      const idAltrePersoneCheDevonoFirmare = this.firmatariAllegatoList
        .filter((firmatario) => !firmatario.firmato && firmatario.idAttore.idPersona.id !== idPersonaLoggedUser)
        .map((firmatario) => firmatario.idAttore.idPersona.id);
      const descrizioneAltrePersoneCheDevonoFirmare = this.firmatariAllegatoList
        .filter((firmatario) => !firmatario.firmato && firmatario.idAttore.idPersona.id !== idPersonaLoggedUser)
        .map((firmatario) => firmatario.idAttore.idPersona.descrizione)
        .join(", ");
      const idPersoneCheHannoFirmato = this.firmatariAllegatoList
        .filter((firmatario) => firmatario.firmato)
        .map((firmatario) => firmatario.idAttore.idPersona.id);
      const descrizionePersoneCheHannoFirmato = this.firmatariAllegatoList
        .filter((firmatario) => firmatario.firmato)
        .map((firmatario) => firmatario.idAttore.idPersona.descrizione)
        .join(", ");
      /* this._infoFirmatari = this.firmatariAllegatoList
        .map((element) =>
          element.firmato
            ? `Firmato da ${element.idAttore.idPersona.descrizione}`
            : `In firma da ${element.idAttore.idPersona.descrizione}`
        )
        .join("\n"); */
      this._infoFirmatari = {
        noFirmatari: false,
        loggedUserDeveFirmare: loggedUserDeveFirmare,
        idAltrePersoneCheDevonoFirmare: idAltrePersoneCheDevonoFirmare,
        descrizioneAltrePersoneCheDevonoFirmare: descrizioneAltrePersoneCheDevonoFirmare,
        idPersoneCheHannoFirmato: idPersoneCheHannoFirmato,
        descrizionePersoneCheHannoFirmato: descrizionePersoneCheHannoFirmato,
      };
    }
  }

  public get eliminabile() {
    return this._eliminabile;
  }

  public set eliminabile(eliminabile: boolean) {
    this._eliminabile = eliminabile;
  }
}

export enum StatoFirmaUtente {
  NON_FIRMABILE,
  FIRMABILE,
  DA_FIRMARE,
  FIRMATO,
}
