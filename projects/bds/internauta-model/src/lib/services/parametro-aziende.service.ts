import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { getInternautaUrl, BaseUrlType } from "../utils/internauta-utils";
import { NextSDREntityProvider } from "@bds/next-sdr";
import { ENTITIES_STRUCTURE } from "../entities/definitions";
import { DatePipe } from "@angular/common";

@Injectable({
  providedIn: "root",
})
export class ParametroAziendeService extends NextSDREntityProvider {
  constructor(
    protected _http: HttpClient,
    protected _datepipe: DatePipe
  ) {
    super(_http, _datepipe, ENTITIES_STRUCTURE.configurazione.parametroaziende, getInternautaUrl(BaseUrlType.Configurazione));
  }
}
