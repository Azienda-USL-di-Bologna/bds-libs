import { DatePipe } from "@angular/common";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { PermessoEntitaStoredProcedure } from "../entities/transient/PermessoEntitaStoredProcedure";
import { getInternautaUrl, BaseUrlType } from "../utils/internauta-utils";

@Injectable({
  providedIn: "root",
})
export class BlackboxPermessiService {
  constructor(protected _http: HttpClient, protected datepipe: DatePipe) {}

  public getPermessiArchivio(
    idArchivio: number,
    onlyPermissionsOfConnectedPersona: boolean = false
  ): Observable<PermessoEntitaStoredProcedure[]> {
    const urlDaChiamare: string = getInternautaUrl(BaseUrlType.Permessi);
    const params: HttpParams = new HttpParams()
      .set("idArchivio", idArchivio.toString())
      .set("onlyPermissionsOfConnectedPersona", onlyPermissionsOfConnectedPersona.toString());
    return this._http.get(urlDaChiamare + "/getPermessiArchivio", { params: params }) as Observable<
      PermessoEntitaStoredProcedure[]
    >;
  }
}
