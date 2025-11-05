import { Utente } from "@bds/internauta-model";
import { Params, Router } from "@angular/router";
import { JwtLoginService } from "./jwt-login.service";
import { HttpClient } from "@angular/common/http";

export enum LoginType {
  Local,
  SSO,
}

export class UtilityFunctions {
  // ritorna il tipo di login in stringa
  public static getLoginTypeStringForSessionStorage(loginType: LoginType): string {
    switch (loginType) {
      case LoginType.Local:
        return "local";
      case LoginType.SSO:
        return "sso";
      default:
        return undefined;
    }
  }

  // ritorna il tipo di login dalla stringa
  public static getLoginTypeFromSessionStorageString(loginType: string): LoginType {
    switch (loginType) {
      case "local":
        return LoginType.Local;
      case "sso":
        return LoginType.SSO;
      default:
        return undefined;
    }
  }

  // creazione dell'utente loggato a partire da UserInfo
  public static buildLoggedUser(userInfo: any): Utente {
    const loggedUser: Utente = new Utente();
    for (const key in userInfo) {
      if (userInfo.hasOwnProperty(key)) {
        loggedUser[key] = userInfo[key];
      }
    }
    return loggedUser;
  }

  public static manageChangeUserLogin(params: Params, loginService: JwtLoginService, router: Router, loginRoute: string) {
    // debugger;
    console.log("dentro subscribe, ", params.hasOwnProperty("impersonatedUser"));
    console.log("chiamo login");
    console.log(
      "impersonateUser: ",
      params["impersonatedUser"],
      "on azienda: ",
      params["aziendaImpersonatedUser"],
      "with code: ",
      params["code"]
    );

    if (params.hasOwnProperty("passToken")) {
      console.log("setto passToken");
      loginService.passToken = params["passToken"].trim();
    }

    if (params.hasOwnProperty("from")) {
      loginService.from = params["from"].trim();
    }

    if (params.hasOwnProperty("code")) {
      loginService.code = params["code"].trim();
    }
    if (params.hasOwnProperty("idToken")) {
      loginService.idToken = params["idToken"].trim();
    }
    // se nei params c'è la proprietà impersonatedUser, allora pulisci la sessione, setta nella sessionStorage l'utente impersonato
    // e cancellalo dai params
    if (params.hasOwnProperty("impersonatedUser")) {
      loginService.clearSession();
      // tslint:disable-next-line:max-line-length
      loginService.setimpersonatedUser(
        params["impersonatedUser"].trim(),
        params["realUser"] ? params["realUser"].trim() : null,
        params["aziendaImpersonatedUser"] ? params["aziendaImpersonatedUser"].trim() : null
      );

      // devi risettare il passtoken se c'è perché il clearSession() lo toglie
      if (params.hasOwnProperty("passToken")) {
        console.log("setto passToken");
        loginService.passToken = params["passToken"].trim();
      }

      // eliminazione dai query params di impersonatedUser
      // this.loginService.redirectTo = this.router.routerState.snapshot.url.replace(/(?<=&|\?)impersonatedUser(=[^&]*)?(&|$)/, "");
      const currentUrl = router.routerState.snapshot.url;
      // if (!currentUrl || currentUrl === "") {
      //   currentUrl = location.pathname + location.search;
      // }
      loginService.redirectTo = UtilityFunctions.removeQueryParams(currentUrl, "realUser");
      loginService.redirectTo = UtilityFunctions.removeQueryParams(loginService.redirectTo, "impersonatedUser");
      loginService.redirectTo = UtilityFunctions.removeQueryParams(loginService.redirectTo, "aziendaImpersonatedUser");
      console.log("STATE: ", loginService.redirectTo);
      router.navigate([loginRoute]);
    }
    if (window.location.href && window.location.href !== "" && params.hasOwnProperty("passToken")) {
      window.history.replaceState(null, document.title, UtilityFunctions.removeQueryParams(window.location.href, "passToken"));
    }
    if (window.location.href && window.location.href !== "" && params.hasOwnProperty("realUser")) {
      window.history.replaceState(null, document.title, UtilityFunctions.removeQueryParams(window.location.href, "realUser"));
    }
    if (window.location.href && window.location.href !== "" && params.hasOwnProperty("impersonatedUser")) {
      window.history.replaceState(
        null,
        document.title,
        UtilityFunctions.removeQueryParams(window.location.href, "impersonatedUser")
      );
    }
    if (window.location.href && window.location.href !== "" && params.hasOwnProperty("aziendaImpersonatedUser")) {
      window.history.replaceState(
        null,
        document.title,
        UtilityFunctions.removeQueryParams(window.location.href, "aziendaImpersonatedUser")
      );
    }
  }

  /**
   * rimuove dall'url il query param passato
   * @param url
   * @param paramToRemove query param da rimuovere
   */
  public static removeQueryParams(url: string, paramToRemove: string): string {
    const splittedUrl: string[] = url.split("?");
    if (splittedUrl.length === 1) {
      return url;
    }
    let purgedQueryParams = "";
    const queryParams: string = splittedUrl[1];
    const splittedQueryParams: string[] = queryParams.split("&");
    for (let i = 0; i < splittedQueryParams.length; i++) {
      const splittedQueryParam: string[] = splittedQueryParams[i].split("=");
      if (splittedQueryParam[0] !== paramToRemove) {
        purgedQueryParams += splittedQueryParams[i] + "&";
      }
    }

    if (purgedQueryParams !== "") {
      return splittedUrl[0] + "?" + purgedQueryParams.substr(0, purgedQueryParams.length - 1);
    } else {
      return splittedUrl[0];
    }
  }
}
