import { DatePipe } from "@angular/common";
import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { BaseUrlType, getInternautaUrl, JobService } from "@bds/internauta-model";
import { Observable } from "rxjs";

@Injectable({
  providedIn: "root",
})
export class MasterjobsUtilsService extends JobService {
  constructor(
    protected _http: HttpClient,
    protected _datepipe: DatePipe
  ) {
    super(_http, _datepipe);
  }

  public getWorkingObjectsNumber(workingObectjId: string, workingObectType: string): Observable<any> {
    let url = getInternautaUrl(BaseUrlType.Masterjobs) + `/getWorkingObjectsNumber`;
    url += `?workingObectjId=${workingObectjId}&workingObectType=${workingObectType}`;
    return this._http.get(url);
  }
}
