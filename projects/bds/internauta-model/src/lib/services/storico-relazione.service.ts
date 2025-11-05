import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { NextSDREntityProvider } from "@bds/next-sdr";
import { DatePipe } from "@angular/common";
import { getInternautaUrl, BaseUrlType } from "../utils/internauta-utils";
import { ENTITIES_STRUCTURE, CUSTOM_SERVER_METHODS } from "../entities/definitions";

@Injectable({
  providedIn: "root",
})
export class StoricoRelazioneService extends NextSDREntityProvider {
  constructor(
    protected _http: HttpClient,
    protected _datepipe: DatePipe
  ) {
    super(_http, _datepipe, ENTITIES_STRUCTURE.baborg.storicorelazione, getInternautaUrl(BaseUrlType.Baborg));
  }

  /**
   * Metodo che data un' idStruttura ci restituisce un array con gli id delle sue strutture antenate
   * come primo elemento c'è il nodo radice e come ultimo il nodo passato come parametro
   * @param idStruttura la struttura di riferimento
   */
  public getStruttureAntenateInStoricoRelazione(idStruttura: number, dataRiferimento?: Date) {
    console.log("StrutturaService", "getStruttureAntenate");

    const parametri = dataRiferimento ? "?dataRiferimento=" + dataRiferimento.getTime() : "";

    const url =
      getInternautaUrl(BaseUrlType.Baborg) + "/" + CUSTOM_SERVER_METHODS.struttureAntenate + "/" + idStruttura + parametri;
    return this.http
      .get<Array<number>>(url)
      .toPromise()
      .then((data) => {
        return data;
      });
  }
}
