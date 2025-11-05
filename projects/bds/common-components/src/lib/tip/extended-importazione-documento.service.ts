import { DatePipe } from "@angular/common";
import { HttpClient, HttpErrorResponse, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import {
  ArchivioDetailView,
  Azienda,
  BaseUrlType,
  getInternautaUrl,
  Persona,
  Struttura,
  ImportazioneDocumentoService,
  TipologiaDoc,
  TipologieDocumentiTip,
  Archivio,
} from "@bds/internauta-model";
import { catchError, Observable, throwError } from "rxjs";

@Injectable({
  providedIn: "root",
})
export class ExtendedImportazioneDocumentoService extends ImportazioneDocumentoService {
  constructor(
    protected _http: HttpClient,
    protected _datepipe: DatePipe
  ) {
    super(_http, _datepipe);
  }

  /**
   * Caricamento CSV
   */
  public uploadCSVPregressi(
    idSessione: number,
    file: File,
    azienda: Azienda,
    tipologia: TipologieDocumentiTip,
    strutturaDefault: Struttura,
    archivioDefault: Archivio,
    separatore: string,
    vicarioDefault: Persona
  ): Observable<any> {
    const formData: FormData = new FormData();
    if (!!idSessione) {
      formData.append("idSessione", idSessione.toString());
    }
    formData.append("idAzienda", azienda.id.toString());
    formData.append("tipologia", tipologia);
    formData.append("idStrutturaDefault", strutturaDefault.id.toString());
    formData.append("idArchivioDefault", archivioDefault?.id.toString());
    formData.append("separatore", separatore);
    formData.append("idVicarioDefault", vicarioDefault.id.toString());
    formData.append("csv", file);
    const apiUrl = getInternautaUrl(BaseUrlType.Tip) + "/" + "uploadCSVPregressi";
    console.log(apiUrl);
    return this._http.post(apiUrl, formData, { reportProgress: true, observe: "events" }).pipe(
      catchError((error: HttpErrorResponse) => {
        return throwError(error);
      })
    );
  }

  /**
   * Viene lanciata l'importazione relativa ai dati della sessione indicata
   * @param idSessione
   * @returns
   */
  public lanciaImportazioneSessione(idSessione: number): Observable<any> {
    const urlDaChiamare: string = getInternautaUrl(BaseUrlType.Tip) + "/" + "transferDocumentiPregressi";
    const params: HttpParams = new HttpParams().set("idSessione", idSessione.toString());
    return this._http.get(urlDaChiamare, { params: params }) as Observable<any>;
  }

  public rivalidaSessione(idSessione: number): Observable<any> {
    const urlDaChiamare: string = getInternautaUrl(BaseUrlType.Tip) + "/" + "validateSessione";
    const params: HttpParams = new HttpParams().set("idSessione", idSessione.toString());
    return this._http.get(urlDaChiamare, { params: params }) as Observable<any>;
  }

  public downloadCSVError(idSessione: number): Observable<any> {
    const urlDaChiamare: string = getInternautaUrl(BaseUrlType.Tip) + "/" + "downloadCSVError";
    const params: HttpParams = new HttpParams().set("idSessione", idSessione.toString());

    const httpOptions = {
      responseType: "blob" as "json",
      params: params,
    };
    return this._http.get(urlDaChiamare, httpOptions) as Observable<any>;
  }
}
