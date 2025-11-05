import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { NextSDREntityProvider } from "@bds/next-sdr";
import { DatePipe } from "@angular/common";
import { getInternautaUrl, BaseUrlType } from "../utils/internauta-utils";
import { ENTITIES_STRUCTURE } from "../entities/definitions";
import { KrintLogDescription } from "../entities/transient/KrintLogDescription";
import { Observable } from "rxjs";

@Injectable({
  providedIn: "root",
})
export class KrintService extends NextSDREntityProvider {
  constructor(
    protected _http: HttpClient,
    protected _datepipe: DatePipe
  ) {
    super(_http, _datepipe, ENTITIES_STRUCTURE.logs.krint, getInternautaUrl(BaseUrlType.Logs));
  }

  public getLogs(krintFilterOptions: KrintFilterOptions): Observable<KrintLogDescription[]> {
    const url = getInternautaUrl(BaseUrlType.Logs) + "/get_logs";
    let parametri = "";
    parametri = this.addParameter(parametri, "codiciOperazioni", krintFilterOptions.codiciOperazioni);
    parametri = this.addParameter(parametri, "idOggetto", krintFilterOptions.idOggetto);
    parametri = this.addParameter(parametri, "tipoOggetto", krintFilterOptions.tipoOggetto);
    parametri = this.addParameter(parametri, "idUtente", krintFilterOptions.idUtente);
    parametri = this.addParameter(parametri, "idOggettoContenitore", krintFilterOptions.idOggettoContenitore);
    parametri = this.addParameter(parametri, "tipoOggettoContenitore", krintFilterOptions.tipoOggettoContenitore);
    parametri = this.addParameter(parametri, "dataDa", krintFilterOptions.dataDa);
    parametri = this.addParameter(parametri, "dataA", krintFilterOptions.dataA);
    return this._http.get(url + "?" + parametri) as Observable<KrintLogDescription[]>;
  }

  private addParameter(params: string, numeParametro: string, valore: any): string {
    if (valore != null) {
      if (params !== "") {
        params += "&" + numeParametro + "=" + valore;
      } else {
        params = numeParametro + "=" + valore;
      }
    }
    return params;
  }
}

export interface KrintFilterOptions {
  codiciOperazioni: string[];
  idOggetto: number;
  tipoOggetto: string;
  idUtente: number;
  idOggettoContenitore: number;
  tipoOggettoContenitore: string;
  dataDa: Date;
  dataA: Date;
}
