import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { getInternautaUrl, BaseUrlType } from "../utils/internauta-utils";
import { Observable } from "rxjs";
import { ParametroAziende } from "../entities/configurazione/ParametroAziende";
import { FirmePersona, TramiteFirma } from "../entities/configurazione/FirmePersona";

@Injectable({
  providedIn: "root",
})
export class ConfigurazioneService {
  private ConfigurazioneController = {
    GET_PARAMETRI_AZIENDE: "getParametriAziende",
    SAVE_ACCESSIBILTA: "saveAccessibilita",
    FIRMA_REMOTA_PROVIDERS: "firmaRemotaProviders",
    FIRMA_USER_SIGNS: "firmaRemotaUserSigns",
  };

  constructor(protected _http: HttpClient) {}

  public getParametriAziende(nome: string, idApplicazioni: string[], idAziende: number[]): Observable<ParametroAziende[]> {
    const url = getInternautaUrl(BaseUrlType.Configurazione) + "/custom/" + this.ConfigurazioneController.GET_PARAMETRI_AZIENDE;
    let parametri = nome || idApplicazioni || idAziende ? "?" : "";
    parametri += nome ? "nome=" + nome : "";
    parametri += idApplicazioni || idAziende ? "&" : "";
    parametri += idApplicazioni ? "idApplicazioni=" + idApplicazioni : "";
    parametri += idAziende ? "&" : "";
    parametri += idAziende ? "idAziende=" + idAziende : "";
    return this._http.get(url + parametri) as Observable<ParametroAziende[]>;
  }

  public getProvidersFirmaRemota(): Observable<any[]> {
    const url = getInternautaUrl(BaseUrlType.Configurazione) + "/custom/" + this.ConfigurazioneController.FIRMA_REMOTA_PROVIDERS;
    return this._http.get(url) as Observable<String[]>;
  }

  public getUserSignsFirmaRemota(username: string, tramiteFirma: TramiteFirma, hostId: string): Observable<any[]> {
    const url = getInternautaUrl(BaseUrlType.Configurazione) + "/custom/" + this.ConfigurazioneController.FIRMA_USER_SIGNS;
    let parametri = "?";
    parametri += "username=" + username + "&";
    parametri += "tramiteFirma=" + tramiteFirma + "&";
    parametri += "hostId=" +  hostId;
    return this._http.get(url + parametri) as Observable<String[]>;
  }
}
