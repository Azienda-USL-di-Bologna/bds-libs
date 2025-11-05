import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { DatePipe } from "@angular/common";
import { NextSDREntityProvider } from "@bds/next-sdr";
import { ENTITIES_STRUCTURE } from "../entities/definitions";
import { BaseUrlType, getInternautaUrl } from "../utils/internauta-utils";
import { RibaltoneDaLanciare } from "../entities/ribaltone-utils/RibaltoneDaLanciare";

@Injectable({
  providedIn: "root",
})
export class RibaltoneDaLanciareService extends NextSDREntityProvider {
  constructor(protected _http: HttpClient, protected _datepipe: DatePipe) {
    super(_http, _datepipe, ENTITIES_STRUCTURE.ribaltoneutils.ribaltonedalanciare, getInternautaUrl(BaseUrlType.RibaltoneUtils));
  }

  public avviaTrasformatore(ribaltamento: RibaltoneDaLanciare) {
    const apiUrl = getInternautaUrl(BaseUrlType.RibaltoneUtils) + "/" + "lanciaTrasformatore";
    console.log(apiUrl);
    return this._http.post(apiUrl, ribaltamento);
  }
}
