import { Injectable } from "@angular/core";
import { HttpClient, HttpEvent, HttpParams, HttpParamsOptions, HttpResponse } from "@angular/common/http";
import { Allegato, AllegatoService, BaseUrlType, getInternautaUrl, TipoDettaglioAllegato } from "@bds/internauta-model";
import { DatePipe } from "@angular/common";
import { catchError, map, Observable, throwError } from "rxjs";
import { Attachment } from "./attachment";
import { PAGE_CONF_NO_LIMIT } from "@bds/next-sdr";

@Injectable()
export class AttachmentsBoxService extends AllegatoService {
  constructor(protected _http: HttpClient, protected _datepipe: DatePipe) {
    super(_http, _datepipe);
  }

  public uploadAttachment(formData: FormData) {
    const apiUrl = getInternautaUrl(BaseUrlType.Scripta) + "/" + "saveAllegato";
    console.log(apiUrl);
    return this.http
      .post<any>(apiUrl, formData, {
        reportProgress: true,
        observe: "events",
      })
      .pipe(
        catchError((err) => {
          console.error("Errore durante l'upload:", err);
          return throwError(() => new Error("Errore upload allegato"));
        })
      );
  }
  /* return this._http
      .post(apiUrl, formData, { reportProgress: true, observe: "events" })
      .pipe(catchError(() => "Errore durante l'upload dell'allegato"));
  } */

  /**
   * Ritorna un Observable il cui risultato è il blob dell'allegato richiesto.
   * @param allegato L'allegato che si vuole.
   */
  public downloadAttachment(allegato: Allegato, tipoDettaglioAllegato: TipoDettaglioAllegato): Observable<any> {
    const url = getInternautaUrl(BaseUrlType.Scripta) + "/allegato/" + allegato.id + "/" + tipoDettaglioAllegato + "/download";
    return this._http.get(url, { responseType: "blob" });
  }

  public downloadSelectedAttachments(idAllegati: number[], idDoc: number): Observable<any> {
    const url = getInternautaUrl(BaseUrlType.Scripta) + "/downloadSelectedAttachments";

    let params = new HttpParams();
    idAllegati.forEach((id) => {
      params = params.append("idAllegati", id.toString());
    });

    return this._http.get(url, { params: params.set("idDoc", idDoc.toString()), responseType: "blob" });
  }

  /**
   * Questo serve a settare visto il documento.
   * @param allegato L'allegato che si vuole.
   */
  public settaVisualizzazioneStampaUnica(allegato: Attachment, idPersona: number): Observable<any> {
    const url = getInternautaUrl(BaseUrlType.Scripta) + "/settaVistaStampaUnica/" + allegato.id;
    const params: HttpParams = new HttpParams().set("idPersona", idPersona.toString());
    const httpOptions = {
      params: params,
    };
    return this._http.post(url, null, httpOptions);
  }

  public verificaFirma(idRepo: string, validationDate: Date) {
    const url = getInternautaUrl(BaseUrlType.Validator) + "/validateSignedFileFromRepo";
    const data = this._datepipe.transform(validationDate, "yyyy-MM-dd'T'HH:mm:ss.SSSSSS");
    const params: HttpParams = new HttpParams().set("fileRepoFileId", idRepo).set("validationDate", data);

    // const httpOptions = {
    //   params: params,
    //   reportProgress: true,
    //   //commento perche non funziona res.utente altrimenti
    //   observe: "response",
    // };
    return this._http
      .get(url, {
        params: params,
        reportProgress: true,
        //commento perche non funziona res.utente altrimenti
        observe: "response",
        responseType: "text",
      })
      .pipe(map((response: HttpResponse<any>) => response));
  }

  public isAllegatoFirmato(idRepo: string) {
    const url = getInternautaUrl(BaseUrlType.Validator) + "/validateSignedFileFromRepo";
    const params: HttpParams = new HttpParams().set("fileRepoFileId", idRepo);
    const httpOptions = {
      params: params,
      reportProgress: true,
      //commento perche non funziona res.utente altrimenti
      observe: "response",
    };
    let firmato: boolean = false;
    return this._http
      .get(url, {
        params: params,
        reportProgress: true,
        //commento perche non funziona res.utente altrimenti
        observe: "response",
        responseType: "text",
      })
      .pipe(map((response: HttpResponse<any>) => response));
  }

  public getSupportedFiles() {
    return this.getData(null, null, null, PAGE_CONF_NO_LIMIT);
  }
}
