import { DatePipe } from "@angular/common";
import { Injectable } from "@angular/core";
import { NextSDREntityProvider } from "@bds/next-sdr";
import { ENTITIES_STRUCTURE } from "../entities/definitions";
import { BaseUrlType, getInternautaUrl } from "../utils/internauta-utils";
import { HttpClient } from "@angular/common/http";

@Injectable({
  providedIn: "root",
})
export class StoricoClassificazioneService extends NextSDREntityProvider {
  constructor(protected _http: HttpClient, protected _datepipe: DatePipe) {
    super(_http, _datepipe, ENTITIES_STRUCTURE.scripta.storicoclassificazione, getInternautaUrl(BaseUrlType.Scripta));
  }
}
