import { Injectable } from "@angular/core";
import { NextSDREntityProvider } from "@bds/next-sdr";
import { HttpClient } from "@angular/common/http";
import { DatePipe } from "@angular/common";
import { ENTITIES_STRUCTURE } from "../entities/definitions";
import { getInternautaUrl, BaseUrlType } from "../utils/internauta-utils";

@Injectable({
  providedIn: "root",
})
export class AmbitiSemanticiService extends NextSDREntityProvider {
  constructor(
    protected _http: HttpClient,
    protected _datepipe: DatePipe
  ) {
    super(_http, _datepipe, ENTITIES_STRUCTURE.permessi.ambitisemantici, getInternautaUrl(BaseUrlType.Permessi));
  }
}
