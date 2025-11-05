import { DatePipe } from "@angular/common";
import { HttpClient, HttpHeaders, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Allegato, BaseUrlType, getInternautaUrl, TipologiaFirma, UrlsGenerationStrategy } from "@bds/internauta-model";
import { JwtLoginService, UtenteUtilities } from "@bds/jwt-login";
import { MessageService } from "primeng/api";

@Injectable({
  providedIn: "root",
})
export class PopUpFirmaInternautaService {
  private utenteUtilitiesLogin: UtenteUtilities;

  constructor(
    protected _http: HttpClient,
    protected _datepipe: DatePipe,
    private loginService: JwtLoginService,
    private messageService: MessageService
  ) {
    this.loginService.loggedUser$.subscribe((loggedUser) => {
      this.utenteUtilitiesLogin = loggedUser;
    });
  }

  public firmaCNS(
    allegatiToSign: any[],
    idAzienda: number,
    idFirmaPersona: number,
    idAttore: number,
    simulateSignature: boolean
  ) {
    const url = getInternautaUrl(BaseUrlType.Scripta) + "/firmaCNS";
    const formData: FormData = new FormData();
    const objectToSign: any = {
      allegatiToSign: allegatiToSign,
      onlyAllegati: true,
    };

    const params: HttpParams = new HttpParams()
      .set("idAttore", idAttore.toString())
      .set("idAziendaFirma", idAzienda)
      .set("idFirmaPersona", idFirmaPersona)
      .set("testMode", simulateSignature);
    const headers: HttpHeaders = new HttpHeaders().set("content-type", "application/json");

    const httpOptions = {
      params: params,
      headers: headers,
    };

    return this._http.post(url, JSON.stringify(objectToSign), httpOptions);
  }

  public startCNS(url: string) {
    window.location.href = url;
  }

  public waitForCNSSignEndAndManageResult(resultChannel: string, filesNumber: number, simulateSignature: boolean) {
    const params: HttpParams = new HttpParams()
      .set("resultChannel", resultChannel)
      .set("filesNumber", filesNumber)
      .set("testMode", simulateSignature);

    const httpOptions = {
      params: params,
    };
    const url = getInternautaUrl(BaseUrlType.Scripta) + "/waitFirmaCNSEndAndManageResult";
    return this._http.get(url, httpOptions);
  }

  public firmaRemotaAruba(allegatiToSign: any[], idAzienda: number, idFirmaPersona: number, idAttore: number, otp: string) {
    const url = getInternautaUrl(BaseUrlType.Scripta) + "/firmaRemota";
    const formData: FormData = new FormData();

    const objectToSign: any = {
      allegatiToSign: allegatiToSign,
      onlyAllegati: true,
    };
    formData.append("objectToSign", JSON.stringify(objectToSign));
    const params: HttpParams = new HttpParams()
      .set("idAttore", idAttore.toString())
      .set("idAzienda", idAzienda)
      .set("idFirmaPersona", idFirmaPersona)
      .set("otp", otp);
    const headers: HttpHeaders = new HttpHeaders().set("content-type", "application/json");
    const httpOptions = {
      params: params,
      headers: headers,
    };

    return this._http.post(url, JSON.stringify(objectToSign), httpOptions);
  }
}
