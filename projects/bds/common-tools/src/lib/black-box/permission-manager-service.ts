import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { BaseUrlType, getInternautaUrl, PermessoEntitaStoredProcedure } from "@bds/internauta-model";
import { UtilityFunctions } from "@bds/next-sdr";
import { DatePipe } from "@angular/common";
import { Injectable } from "@angular/core";

// export enum PermissionManagerAdditonalDataKey {
//   calcolaPermessiEsplicitiByArchivio,
// }

export interface PermissionManagerAdditonalDataMap {
  calcolaPermessiEsplicitiByArchivio?: number[];
}

export abstract class PermissionManagerService {
  constructor(protected _http: HttpClient, protected permissionBaseUrl, protected datepipe: DatePipe) {}

  managePermission(permessi: PermessoEntitaStoredProcedure[]): Observable<any> {
    return this._http.post(
      this.permissionBaseUrl + "/managePermissions",
      UtilityFunctions.cleanArrayForHttpCall(permessi, this.datepipe)
    );
  }

  managePermissionsGestoriPec(json: any): Observable<any> {
    return this._http.post(
      this.permissionBaseUrl + "/managePermissionsGestoriPec",
      UtilityFunctions.cleanArrayForHttpCall(json, this.datepipe)
    );
  }

  managePermissionsAssociazioniPecStruttura(json: any): Observable<any> {
    return this._http.post(
      this.permissionBaseUrl + "/managePermissionsAssociazioniPecStruttura",
      UtilityFunctions.cleanArrayForHttpCall(json, this.datepipe)
    );
  }

  //da aggiungere un nuovo valore alla mappa ma renderlo retrocompatibile con le altre menagePermissionAdvanced
  managePermissionsAdvanced(
    permessi: PermessoEntitaStoredProcedure[],
    permessiAggiunti?: PermessoEntitaStoredProcedure[],
    dataDiLavoro?: Date,
    ambitiInteressati?: string[],
    tipiInteressati?: string[],
    additionalData?: PermissionManagerAdditonalDataMap
  ): Observable<any> {
    let permessiAggiuntiCleaned = null;
    let pDataDiLavoro = null;
    if (permessiAggiunti) {
      permessiAggiuntiCleaned = UtilityFunctions.cleanArrayForHttpCall(permessiAggiunti, this.datepipe);
    }
    if (dataDiLavoro) {
      pDataDiLavoro = dataDiLavoro.getTime();
    }
    return this._http.post(this.permissionBaseUrl + "/managePermissionsAdvanced", {
      permessiEntita: UtilityFunctions.cleanArrayForHttpCall(permessi, this.datepipe),
      permessiAggiunti: permessiAggiuntiCleaned,
      dataDiLavoro: pDataDiLavoro,
      ambitiInteressati: ambitiInteressati,
      tipiInteressati: tipiInteressati,
      additionalData: additionalData,
    });
  }

  //permessi del passato di un archivio. Al momento torna solo i permessi VICARIO e RESPONSABILE
  public getStoricoPermessiArchivio(
    idArchivio: number,
    onlyPermissionsOfConnectedPersona: boolean = false
  ): Observable<PermessoEntitaStoredProcedure[]> {
    const urlDaChiamare: string = getInternautaUrl(BaseUrlType.Permessi);
    const params: HttpParams = new HttpParams()
      .set("idArchivio", idArchivio.toString())
      .set("onlyPermissionsOfConnectedPersona", onlyPermissionsOfConnectedPersona.toString());
    return this._http.get(urlDaChiamare + "/getStoricoPermessiArchivio", { params: params }) as Observable<
      PermessoEntitaStoredProcedure[]
    >;
  }
}
