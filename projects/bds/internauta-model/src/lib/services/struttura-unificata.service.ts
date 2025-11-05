import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { NextSDREntityProvider, BatchOperation } from "@bds/next-sdr";
import { DatePipe } from "@angular/common";
import { getInternautaUrl, BaseUrlType } from "../utils/internauta-utils";
import { ENTITIES_STRUCTURE } from "../entities/definitions";
import { Observable } from "rxjs";
import { StrutturaUnificata } from "../entities/baborg/StrutturaUnificata";

@Injectable({
  providedIn: "root",
})
export class StrutturaUnificataService extends NextSDREntityProvider {
  private classDescriptionLocal = "StrutturaUnificataService";

  constructor(
    protected http: HttpClient,
    protected datepipe: DatePipe
  ) {
    super(http, datepipe, ENTITIES_STRUCTURE.baborg.strutturaunificata, getInternautaUrl(BaseUrlType.Baborg));
  }

  update(elementToUpdate: StrutturaUnificata): Observable<any> {
    return super.patchHttpCall(elementToUpdate, elementToUpdate.id);
  }

  insert(elementToInsert: StrutturaUnificata, datepipe: DatePipe): Observable<any> {
    return super.postHttpCall(elementToInsert);
  }

  delete(elementToDelete: StrutturaUnificata): Observable<any> {
    return super.deleteHttpCall(elementToDelete.id);
  }

  batch(batchOperations: BatchOperation[]): Observable<any> {
    return super.batchHttpCall(batchOperations);
  }
}
