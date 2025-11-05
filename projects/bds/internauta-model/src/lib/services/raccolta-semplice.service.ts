import { DatePipe } from "@angular/common";
import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { NextSDREntityProvider } from "@bds/next-sdr";
import { BaseUrlType, getInternautaUrl } from "../utils/internauta-utils";
import { CUSTOM_SERVER_METHODS, ENTITIES_STRUCTURE } from "../entities/definitions";
import { Observable } from "rxjs";

@Injectable({
  providedIn: "root"
})
export class RaccoltaSempliceService extends NextSDREntityProvider {
  constructor(
    protected _http: HttpClient,
    protected _datepipe: DatePipe
  ) {
    super(_http, _datepipe, ENTITIES_STRUCTURE.scripta.raccoltaSemplice, getInternautaUrl(BaseUrlType.Scripta));
  }

  public createRS(data: FormData): Observable<any> {
    const url = getInternautaUrl(BaseUrlType.Scripta) + "/" + CUSTOM_SERVER_METHODS.createRS;
    return this.http.post(url, data, { responseType: "text" }) as Observable<any>;
  }
}