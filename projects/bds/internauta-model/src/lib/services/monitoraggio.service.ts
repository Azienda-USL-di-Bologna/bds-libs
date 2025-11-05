import { Injectable } from "@angular/core";
import { NextSDREntityProvider } from "@bds/next-sdr";
import { DatePipe } from "@angular/common";
import { HttpClient } from "@angular/common/http";
import { BaseUrlType, getInternautaUrl } from "../utils/internauta-utils";
import { CUSTOM_SERVER_METHODS, ENTITIES_STRUCTURE } from "../entities/definitions";
import { Observable } from "rxjs";
import { Monitoraggio } from "../entities/scripta/Monitoraggio";

@Injectable({
  providedIn: "root"
})
export class MonitoraggioService extends NextSDREntityProvider {
  constructor(
    protected _http: HttpClient,
    protected _datepipe: DatePipe
  ) {
    super(_http, _datepipe, ENTITIES_STRUCTURE.scripta.monitoraggio, getInternautaUrl(BaseUrlType.Scripta));
  }

  public getMonitoraggioByIdDoc(idDoc: number): Observable<any> {
    const url = getInternautaUrl(BaseUrlType.Scripta) + "/" + CUSTOM_SERVER_METHODS.getMonitoraggioByIdDoc + "/" + idDoc;
    return this._http.get(url) as Observable<Monitoraggio>;
  }

  public isMonitoratoByIdEsterno(idEsterno: string): Observable<boolean> {
    const url = getInternautaUrl(BaseUrlType.Scripta) + "/" + CUSTOM_SERVER_METHODS.isMonitoratoByGuid + "/" + idEsterno;
    return this.http.get(url) as Observable<boolean>;
  }
}
