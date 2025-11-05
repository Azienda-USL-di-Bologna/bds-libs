import { DatePipe } from "@angular/common";
import { HttpClient } from "@angular/common/http";
import { NextSDREntityProvider } from "@bds/next-sdr";
import { Injectable } from "@angular/core";
import { ENTITIES_STRUCTURE } from "../entities/definitions";
import { BaseUrlType, getInternautaUrl } from "../utils/internauta-utils";

@Injectable({
  providedIn: "root",
})
export class CollegioSindacaleService extends NextSDREntityProvider {
  constructor(protected _http: HttpClient, protected _datepipe: DatePipe) {
    super(_http, _datepipe, ENTITIES_STRUCTURE.scripta.collegiosindacale, getInternautaUrl(BaseUrlType.Scripta));
  }
}
