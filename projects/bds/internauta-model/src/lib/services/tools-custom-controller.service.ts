import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { getInternautaUrl, BaseUrlType } from "../utils/internauta-utils";
import { Observable } from "rxjs";

@Injectable({
  providedIn: "root",
})
export class ToolsService {
  private ToolsController = {
    GET_CLIENT_INFO: "getClientInfo",
    SEND_SMART_WORKING_MAIL: "sendSmartWorkingMail",
    INVIA_SEGNALAZIONE: "inviaSegnalazione",
  };
  constructor(protected _http: HttpClient) {}

  public getClientInfo(): Observable<ClientInfo> {
    const url = getInternautaUrl(BaseUrlType.Tools) + "/" + this.ToolsController.GET_CLIENT_INFO;
    return this._http.get(url) as Observable<ClientInfo>;
  }

  public sendSmartWorkingMail(data: any): Observable<any> {
    const url = getInternautaUrl(BaseUrlType.Tools) + "/" + this.ToolsController.SEND_SMART_WORKING_MAIL;
    return this._http.post(url, data) as Observable<any>;
  }

  public inviaSegnalazione(data: FormData): Observable<any> {
    const url = getInternautaUrl(BaseUrlType.Tools) + "/" + this.ToolsController.INVIA_SEGNALAZIONE;
    return this._http.post(url, data, { responseType: "text" }) as Observable<any>;
  }
}

export interface ClientInfo {
  ip: string;
  hostName: string;
}
