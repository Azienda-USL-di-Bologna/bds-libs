import { DatePipe } from "@angular/common";
import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { NextSDREntityProvider } from "@bds/next-sdr";
import { Observable } from "rxjs";
import { CUSTOM_SERVER_METHODS, ENTITIES_STRUCTURE } from "../entities/definitions";
import { DocDoc } from "../entities/scripta/DocDoc";
import { BaseUrlType, getInternautaUrl } from "../utils/internauta-utils";

@Injectable({
  providedIn: "root",
})
export class DocDocService extends NextSDREntityProvider {
  constructor(protected _http: HttpClient, protected _datepipe: DatePipe) {
    super(_http, _datepipe, ENTITIES_STRUCTURE.scripta.docdoc, getInternautaUrl(BaseUrlType.Scripta));
  }

  /**Metodo per trovare tutti i doc collegati ad un idSorgente */
  public getDocsDocsByIdDocSorgente(idDocSorgente: number): Observable<any[]> {
    const url =
      getInternautaUrl(BaseUrlType.Scripta) + "/" + CUSTOM_SERVER_METHODS.getDocDocByIdDocSorgente + "/" + idDocSorgente;
    return this._http.get(url) as Observable<DocDoc[]>;
  }

  /**Metodo per trovare tutti i doc collegati ad un idDocDestinazione */
  public getDocsDocsByIdDocDestinazione(idDocDestinazione: number): Observable<any[]> {
    const url =
      getInternautaUrl(BaseUrlType.Scripta) + "/" + CUSTOM_SERVER_METHODS.getDocDocByIdDocDestinazione + "/" + idDocDestinazione;
    return this._http.get(url) as Observable<DocDoc[]>;
  }
}
