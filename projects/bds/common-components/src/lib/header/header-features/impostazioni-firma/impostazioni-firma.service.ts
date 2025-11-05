import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { DatePipe } from "@angular/common";
import { BaseUrlType, Configuration, DominioAruba, getInternautaUrl } from "@bds/internauta-model";
import { Observable } from "rxjs";

@Injectable({
  providedIn: "root",
})
export class ImpostazioniFirmaService {
  constructor(
    protected _http: HttpClient,
    protected _datepipe: DatePipe
  ) {}

  public getDominiAruba(): Observable<DominioAruba[]> {
    return this._http.get(getInternautaUrl(BaseUrlType.FirmaRemotaAruba) + "/domini") as Observable<DominioAruba[]>;
  }

  public getConfiguration(): Observable<Configuration[]> {
    return this._http.get(getInternautaUrl(BaseUrlType.FirmaRemotaAruba) + "/configurations") as Observable<Configuration[]>;
  }
}
