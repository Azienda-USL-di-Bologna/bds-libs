import { Injectable, Inject, OnDestroy } from "@angular/core";
import { BehaviorSubject, Observable, Subject, Subscription } from "rxjs";
import { Utente, getInternautaUrl, BaseUrlType, Applicazioni } from "@bds/internauta-model";
import { JWTModuleConfig } from "./jwt-login-module-config";
import { HttpClient, HttpParams } from "@angular/common/http";
import { LoginType, UtilityFunctions } from "./utility-functions";
import { UtenteUtilities, ApplicationMode } from "./utente-utilities";
import { IntimusClientService, IntimusCommand, IntimusCommands } from "@bds/common-tools";

@Injectable({
  providedIn: "root",
})
export class JwtLoginService implements OnDestroy {
  private _token: string;
  private _passToken: string;
  private _loginMethod: LoginType;
  private _redirectTo: string;
  private _loggedUser$: BehaviorSubject<UtenteUtilities> = new BehaviorSubject(null);
  private _isUserImpersonated = false;
  private _from;
  private _settingsChangedNotifier$: Subject<any> = new Subject();
  private logoutUrlTemplate: string;
  private subscriptions: Subscription[] = [];
  private intimusSubscribbed = false;
  private _newUserAccess: boolean = true;
  private _code: string;
  private _idToken: string;
  private INVALID_URL_STRING_RD0: string = "RD0";
  private INVALID_URL_STRING_rd0: string = "rd0";
  private REPLACE_STRING_FOR_RD0: string = "__ERRE_DI_ZERO__";
  private REPLACE_STRING_FOR_rd0: string = "__erre_di_zero__";

  get newUserAccess(): boolean {
    return this._newUserAccess;
  }

  set newUserAccess(newUserAccess: boolean) {
    this._newUserAccess = newUserAccess;
  }

  get code(): string {
    return this._code;
  }

  set code(code: string) {
    this._code = code;
  }

  get idToken(): string {
    return this._idToken;
  }

  set idToken(idToken: string) {
    this._idToken = idToken;
  }

  constructor(
    @Inject("loginConfig") private loginConfig: JWTModuleConfig,
    private http: HttpClient,
    private intimusClientService: IntimusClientService
  ) {
    // si sottoscrive a intimus una volta che l'utente è connesso
    this.subscriptions.push(
      this._loggedUser$.subscribe((u: UtenteUtilities) => {
        if (u) {
          // this.utenteUtilities = u;
          if (!this.intimusSubscribbed) {
            this.subscriptions.push(
              this.intimusClientService.command$.subscribe((command: IntimusCommand) => {
                if (command.command === IntimusCommands.Logout) {
                  this._logout(this.loginConfig.logoutRedirectRoute);
                }
              })
            );
            this.intimusSubscribbed = true;
          }
        }
      })
    );
  }

  get loggedUser$(): Observable<UtenteUtilities> {
    return this._loggedUser$.asObservable();
  }

  public setLoggedUser$(loggedUser: Utente, force = false) {
    console.log("Dentro setLoggedUser$", loggedUser, force);
    if (loggedUser && (force || !this._loggedUser$.getValue())) {
      const jsonParametri = loggedUser.aziendaLogin.parametriMap;
      this.logoutUrlTemplate = jsonParametri["logoutUrl"] as string;
      this._loggedUser$.next(new UtenteUtilities(loggedUser, this, this.loginConfig, this.http, this.getApplicationMode()));
      sessionStorage.setItem("loggedUser", JSON.stringify(loggedUser));
    } else if (this._loggedUser$.getValue() && !loggedUser) {
      console.log("Svuoto il _loggedUser$");
      this._loggedUser$.next(null);
      sessionStorage.removeItem("loggedUser");
      sessionStorage.removeItem("applicationMode");
    }
  }

  /**
   * setta l'url assoluto del login, è necessario perchè altrimenti nel caso in cui l'url non è costante
   * non si riesce a calcolarlo all'avvio e si va a settare quindi nell'ngOnInit dell'AppComponent
   */
  public setLoginUrl(url: string) {
    this.loginConfig.loginURL = url;
  }

  /**
   * setta l'url assoluto della servlet che genera il passToken, è necessario perchè altrimenti nel caso in cui l'url non è costante
   * non si riesce a calcolarlo all'avvio e si va a settare quindi nell'ngOnInit dell'AppComponent
   */
  public setPassTokenGeneratorURL(url: string) {
    this.loginConfig.passTokenGeneratorURL = url;
  }

  /**
   * setta l'url assoluto della servlet che viene chiamata dall'applicazione principale per indicare al backend che non si è in IDLE;
   * è necessario perchè altrimenti nel caso in cui l'url non è costante
   * non si riesce a calcolarlo all'avvio e si va a settare quindi nell'ngOnInit dell'AppComponent
   */
  public setRefreshSessionInternautaUrl(url: string) {
    this.loginConfig.refreshSessionInternautaUrl = url;
  }

  public getRefreshSessionInternautaUrl(): string {
    return this.loginConfig.refreshSessionInternautaUrl;
  }

  /**
   * setta l'url assoluto della servlet che scrive le impostazioni dell'applicazione su BD,
   * è necessario perchè altrimenti nel caso in cui l'url non è costante
   * non si riesce a calcolarlo all'avvio e si va a settare quindi nell'ngOnInit dell'AppComponent
   */
  public setImpostazioniApplicazioniUrl(url: string) {
    this.loginConfig.setImpostazioniApplicazioniUrl = url;
  }

  get isUserImpersonated() {
    return this._isUserImpersonated;
  }

  set isUserImpersonated(val: boolean) {
    this._isUserImpersonated = val;
  }

  get token() {
    return this._token;
  }

  set token(token: string) {
    this._token = token;
  }

  get passToken() {
    return this._passToken;
  }

  set passToken(passToken: string) {
    this._passToken = passToken;
  }

  get loginMethod() {
    return this._loginMethod;
  }

  set loginMethod(loginMethod: LoginType) {
    this._loginMethod = loginMethod;
  }

  get redirectTo() {
    return this._redirectTo;
  }

  get from() {
    return this._from;
  }

  set from(value: string) {
    this._from = value;
  }

  set redirectTo(redirectTo: string) {
    this._redirectTo = redirectTo;
  }

  public setimpersonatedUser(impersonatedUser: string, realUser: string, aziendaImpersonatedUser) {
    if (impersonatedUser) {
      sessionStorage.setItem("impersonatedUser", impersonatedUser);
      sessionStorage.setItem("realUser", realUser);
      sessionStorage.setItem("aziendaImpersonatedUser", aziendaImpersonatedUser);
    } else {
      sessionStorage.removeItem("impersonatedUser");
      sessionStorage.removeItem("realUser");
      sessionStorage.removeItem("aziendaImpersonatedUser");
    }
  }

  public getImpersonateUser(): string {
    let val = sessionStorage.getItem("impersonatedUser");
    if (val && val === "") {
      val = null;
    }
    return val;
  }

  public getApplicationMode(): ApplicationMode {
    let val = sessionStorage.getItem("applicationMode") as ApplicationMode;

    return val;
  }

  public getAziendaImpersonateUser(): string {
    let val = sessionStorage.getItem("aziendaImpersonatedUser");
    if (val && val === "") {
      val = null;
    }
    return val;
  }

  public getRealUser(): string {
    let val = sessionStorage.getItem("realUser");
    if (val && val === "") {
      val = null;
    }
    return val;
  }

  public getMainApp(): boolean {
    return this.loginConfig.mainApp;
  }

  // pulitura delle variabili di sessione
  public clearSession() {
    this._token = null;
    this._passToken = null;
    this._loginMethod = null;
    this._redirectTo = null;
    this._newUserAccess = true;
    sessionStorage.setItem("token", "");
    sessionStorage.setItem("loggedUser", "");
    sessionStorage.setItem("loginMethod", "");
    sessionStorage.setItem("redirectTo", "");
    sessionStorage.setItem("reloadLoggedUser", "");
    sessionStorage.setItem("newUserAccess", "");
    sessionStorage.setItem("applicationMode", "");
    sessionStorage.removeItem("alreadyRedirect");
    this.setLoggedUser$(null);
  }

  // richiesta di login
  // tslint:disable-next-line:max-line-length
  public login(
    loginType: LoginType,
    username: string = null,
    password: string = null,
    realUser: string = null,
    idAzienda: string = null,
    passToken: string,
    code: string,
    idToken: string = null
  ): Observable<Utente> {
    switch (loginType) {
      case LoginType.Local:
        return this.loginLocal(username, password, realUser, passToken);
      case LoginType.SSO:
        return this.loginSSO(username, idAzienda, passToken, code, idToken);
    }
  }

  private _logout(logoutRedirectRoute: string, disableCloseWindows: boolean = false) {
    if (this.loginMethod !== LoginType.SSO) {
      this.clearSession();
      window.location.reload();
    } else {
      // prende l'url di logout dall'azienda dell'utente loggato
      this.clearSession();
      const lastSlash: number = window.location.href.lastIndexOf("/");
      if (this.loginConfig.loggedOutComponentRoute && this.loginConfig.loggedOutComponentRoute !== "") {
        const logoutUrl: string = window.location.href.substring(0, lastSlash) + this.loginConfig.loggedOutComponentRoute;
        window.location.href = logoutUrl;
      } else {
        const returnUrl: string = window.location.href.substring(0, lastSlash) + logoutRedirectRoute;
        window.location.href = this.logoutUrlTemplate.replace("[return-url]", returnUrl);
      }
    }
  }

  public logout(logoutRedirectRoute: string, disableCloseWindows: boolean = false) {
    if (!disableCloseWindows && (this.isUserImpersonated || (this.from && this.from !== ""))) {
      this.clearSession();
      window.close();
    } else {
      const logoutUrl: string = getInternautaUrl(BaseUrlType.LogoutApi) + "?redirectUrl=" + getInternautaUrl(BaseUrlType.Logout);
      this.http.get(logoutUrl, { params: { application: this.loginConfig.applicazione } }).subscribe();
    }
  }

  // richiesta di login con SSO in GET
  private loginSSO(
    impersonatedUser: string = null,
    idAzienda: string = null,
    passToken: string,
    code: string,
    idToken: string = null
  ): Observable<Utente> {
    let requestParams: HttpParams = new HttpParams();
    console.log("passToken1: ", passToken);
    // se ho passanto utente impersonato bisogna inserirlo nella richiesta
    requestParams = requestParams.append("application", this.loginConfig.applicazione);
    if (idAzienda) {
      requestParams = requestParams.append("azienda", idAzienda);
    }
    if (impersonatedUser) {
      requestParams = requestParams.append("impersonatedUser", impersonatedUser);
    }
    if (passToken) {
      requestParams = requestParams.append("passToken", passToken);
    }
    if (code) {
      requestParams = requestParams.append("code", code);
    }
    // Gestione idToken da Azure AD
    if (idToken) {
      requestParams = requestParams.append("idToken", idToken);
      console.log("idToken presente nel login SSO");
    }

    requestParams = requestParams.append("newUserAccess", (!!this._newUserAccess).toString());

    return new Observable((observer) => {
      this.http.get(this.loginConfig.loginURL, { params: requestParams, observe: "response" }).subscribe(
        (data) => {
          if (data.status == 201) {
            window.location.href = data.headers.get("Location");
          } else {
            observer.next(this.setDataLogin(data.body, LoginType.SSO));
          }
        },
        (err) => {
          console.log("error", err);
          observer.error(err);
        }
      );
    });
  }

  // richiesta di login in POST, usata per fare login se si è in locale
  private loginLocal(username: string, password: string, realUser: string, passToken: string): Observable<Utente> {
    console.log("passToken: ", passToken);
    return new Observable((observer) => {
      this.http
        .post(this.loginConfig.loginURL, {
          username: username,
          password: password,
          realUser: realUser,
          application: this.loginConfig.applicazione,
          passToken: passToken,
          newUserAccess: !!this._newUserAccess,
        })
        .subscribe(
          (data) => {
            observer.next(this.setDataLogin(data, LoginType.Local));
          },
          (err) => {
            observer.error(err);
          }
        );
    });
  }

  // setting dei dati nelle variabili e nella sessione con utente loggato
  private setDataLogin(data: any, loginMethod: LoginType): Utente {
    const loggedUser: Utente = UtilityFunctions.buildLoggedUser(data.userInfo);
    this.token = data.token;
    this._loginMethod = loginMethod;
    this._newUserAccess = false;

    sessionStorage.setItem("loginMethod", UtilityFunctions.getLoginTypeStringForSessionStorage(loginMethod));
    sessionStorage.setItem("token", data.token);
    sessionStorage.setItem("loggedUser", JSON.stringify(data.userInfo));
    sessionStorage.setItem("newUserAccess", this._newUserAccess.toString());
    sessionStorage.setItem("applicationMode", data.applicationMode);
    // this.setimpersonatedUser(loggedUser.username);

    return loggedUser;
  }

  public get settingsChangedNotifier$(): Subject<any> {
    return this._settingsChangedNotifier$;
  }

  /**
   * Genera il link per aprire una nuova finestra aggiungendo il passToken
   * @param initialUrl url iniziale da manipolare
   * @param addRichiestaParams indica se aggiungere il parametro richeista=<uuid> che serve alle applicazioni inde
   *  (passare true solo se il link apre un applicazione INDE). Default false.
   * @param openWindow: indica se la funzione apre anche la nuova finestra. Default true.
   */
  // tslint:disable-next-line:max-line-length
  public buildInterAppUrl(
    initialUrl: string,
    encodeParams: boolean,
    addRichiestaParam: boolean,
    addPassToken: boolean,
    openWindow: boolean,
    saveAndRestoreLoggedUser = true,
    windowName?: string,
    idApplicazione?: Applicazioni
  ): Observable<string> {
    let concatChar: string = initialUrl.indexOf("?") < 0 ? "?" : "&";
    let url: string = initialUrl;
    if (addRichiestaParam) {
      if (encodeParams) {
        url += encodeURIComponent(concatChar + "richiesta=" + this.myRandomUUID());
      } else {
        url += concatChar + "richiesta=" + this.myRandomUUID();
      }
      concatChar = "&";
    }

    const siStaAprendoAppInde =
      idApplicazione === Applicazioni.deli ||
      idApplicazione === Applicazioni.dete ||
      idApplicazione === Applicazioni.procton ||
      idApplicazione === Applicazioni.babel;

    if (siStaAprendoAppInde) {
      // Controllo i concatChar,se contengono le stringhe proibite con RD0 o rd0 le sostituisco con altre
      if (url.indexOf(this.INVALID_URL_STRING_RD0) >= 0) {
        url = url.replaceAll(this.INVALID_URL_STRING_RD0, this.REPLACE_STRING_FOR_RD0);
      }
      if (url.indexOf(this.INVALID_URL_STRING_rd0) >= 0) {
        url = url.replaceAll(this.INVALID_URL_STRING_rd0, this.REPLACE_STRING_FOR_rd0);
      }
    }

    return new Observable((observer) => {
      if (addPassToken) {
        this.http.get(this.loginConfig.passTokenGeneratorURL, { responseType: "text" }).subscribe((passToken: string) => {
          if (openWindow) {
            let reloadLoggedUserValue: string;
            if (saveAndRestoreLoggedUser) {
              /* bisogna eliminare la chiave "reloadLoggedUser" dal sessionStorage prima di aprire la finsestra per far si
               *  che venga ricaricato l'utente nella nuova applicazione, altrimenti eredità i valori dalla scrivania */
              reloadLoggedUserValue = sessionStorage.getItem("reloadLoggedUser");
              sessionStorage.removeItem("reloadLoggedUser");
            }
            if (encodeParams) {
              url += encodeURIComponent(concatChar + "passToken=" + passToken);
            } else {
              url += concatChar + "passToken=" + passToken;
            }
            window.open(url, windowName);
            if (saveAndRestoreLoggedUser) {
              sessionStorage.setItem("reloadLoggedUser", reloadLoggedUserValue);
            }
          }
          observer.next(url);
        });
      } else {
        if (openWindow) {
          window.open(url, windowName);
        }
        observer.next(url);
      }
    });
  }

  /**************************
   ** SuperSaloRollsTheUUID **
   **************************/
  private myRandomUUID() {
    // 8 - 4 - 4 - 4 - 16
    return (
      this.fourRandomChar() +
      this.fourRandomChar() + // 8
      "-" +
      this.fourRandomChar() +
      "-" +
      this.fourRandomChar() +
      "-" + // -4-4-4-
      this.fourRandomChar() +
      this.fourRandomChar() +
      this.fourRandomChar()
    ); // 16
  }

  private fourRandomChar() {
    return Math.floor((1 + Math.random()) * 0x10000)
      .toString(16)
      .substring(1);
  }

  public ngOnDestroy() {}
}
