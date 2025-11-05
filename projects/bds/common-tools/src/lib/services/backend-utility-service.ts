import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Applicazioni, BaseUrlType, getInternautaUrl } from "@bds/internauta-model";
import { map } from "rxjs/operators";
import { CUSTOM_SERVER_METHODS } from "@bds/internauta-model";

@Injectable({
  providedIn: "root",
})
export class BackendUtilityService {
  constructor(private _http: HttpClient) {}

  public newDate(url: string): Promise<Date> {
    let data: Date;
    return this._http
      .get(url + "/newdate")
      .pipe(
        map((dateString) => {
          return new Date(dateString as string);
        })
      )
      .toPromise();
  }

  /*
  chiamata per scaricare il modello CSV per importare i contatti in rubrica
  */
  public getCsvFileFromRemote(idAzienda: number, idApplicazione: Applicazioni, filename: string) {
    const url = new URL(CUSTOM_SERVER_METHODS.downloadCSVModel, getInternautaUrl(BaseUrlType.Tools) + "/");
    url.searchParams.append("idAzienda", idAzienda.toString());
    url.searchParams.append("idApplicazione", idApplicazione);
    url.searchParams.append("filename", filename);
    const httpOptions = {
      responseType: "blob" as "json",
    };

    return this._http.get(url.toString(), httpOptions);
  }
}
