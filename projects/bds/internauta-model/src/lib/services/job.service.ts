import { DatePipe } from "@angular/common";
import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { NextSDREntityProvider } from "@bds/next-sdr";
import { ENTITIES_STRUCTURE } from "../entities/definitions";
import { BaseUrlType, getInternautaUrl } from "../utils/internauta-utils";

@Injectable({
  providedIn: "root",
})
export class JobService extends NextSDREntityProvider {
  constructor(
    protected _http: HttpClient,
    protected _datepipe: DatePipe
  ) {
    super(_http, _datepipe, ENTITIES_STRUCTURE.masterjobs.job, getInternautaUrl(BaseUrlType.Masterjobs));
  }
}
