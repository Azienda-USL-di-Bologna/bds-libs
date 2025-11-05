import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { NextSDREntityProvider } from "@bds/next-sdr";
import { DatePipe } from "@angular/common";
import { getInternautaUrl, BaseUrlType } from "../utils/internauta-utils";
import { ENTITIES_STRUCTURE, CUSTOM_SERVER_METHODS } from "../entities/definitions";

@Injectable({
  providedIn: "root",
})
export class StrutturaService extends NextSDREntityProvider {
  constructor(
    protected _http: HttpClient,
    protected _datepipe: DatePipe
  ) {
    super(_http, _datepipe, ENTITIES_STRUCTURE.baborg.struttura, getInternautaUrl(BaseUrlType.Baborg));
  }

  /**
   * Metodo che data un' idStruttura ci restituisce un array con gli id delle sue strutture antenate
   * come primo elemento c'è il nodo radice e come ultimo il nodo passato come parametro
   * @param idStruttura la struttura di riferimento
   * RM 44811: Sostituita questa api con l'altra che si trova in StoricoRelazioneService
   */
  public getStruttureAntenate(idStruttura: number) {
    console.log("StrutturaService", "getStruttureAntenate");
    const url = getInternautaUrl(BaseUrlType.Baborg) + "/" + CUSTOM_SERVER_METHODS.struttureAntenate + "/" + idStruttura;
    return this.http
      .get<Array<number>>(url)
      .toPromise()
      .then((data) => {
        return data;
      });
  }
}
