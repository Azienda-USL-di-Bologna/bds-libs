import { Inject, Injectable } from "@angular/core";
import { ActivatedRouteSnapshot, RouterStateSnapshot, Router, ActivatedRoute, Params } from "@angular/router";
import { Observable } from "rxjs";
import { JWTModuleConfig } from "../jwt-login-module-config";
import { JwtLoginService } from "../jwt-login.service";
import { UtilityFunctions, LoginType } from "../utility-functions";
import { Utente } from "@bds/internauta-model";
import { SessionManager, LogoutType } from "../session-manager";

@Injectable()
export class LoginGuard  {
  constructor(
    @Inject("loginConfig") private loginConfig: JWTModuleConfig,
    private router: Router,
    private route: ActivatedRoute,
    private loginService: JwtLoginService,
    private sessionManager: SessionManager
  ) {}

  public canActivate(next: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> | Promise<boolean> | boolean {
    console.log("LoginGuard - this.loginService.token: ", this.loginService.token);
    const a = this.route;
    //debugger;
    if (!this.loginService.token) {
      // se ho chiesto di andare su una rotta che non è quella di login, la salvo in modo che dopo il login mi può fare il redirect
      if (!(state.url.substring(0, this.loginConfig.loginComponentRoute.length) === this.loginConfig.loginComponentRoute)) {
        // tslint:disable-next-line:max-line-length
        UtilityFunctions.manageChangeUserLogin(
          state.root.queryParams as Params,
          this.loginService,
          this.router,
          this.loginConfig.loginComponentRoute
        );
        this.loginService.redirectTo = state.url;
        sessionStorage.setItem("redirectTo", state.url);
      }
      console.log("LoginGuard: redirect to login(), nome: " + this.loginConfig.loginComponentRoute);
      this.router.navigate([this.loginConfig.loginComponentRoute]);
      return false;
    } else {
      // UtilityFunctions.manageChangeUserLogin(state.root.queryParams as Params, this.loginService, this.router, this.loginConfig.loginComponentRoute);
      // se nell'url c'è il passtoken, lo setto nel loginService
      if (state.root.queryParams.hasOwnProperty("passToken")) {
        console.log("setto passToken");
        this.loginService.passToken = state.root.queryParams["passToken"].trim();
      }
      const reloadLoggedUserString = sessionStorage.getItem("reloadLoggedUser");
      console.log("LoginGuard - reloadLoggedUser: ", reloadLoggedUserString);
      const reloadLoggedUser = !reloadLoggedUserString || reloadLoggedUserString === "" || reloadLoggedUserString === "true";
      if (reloadLoggedUser) {
        // sappiamo che e' gia' stato fatto il login, newAccess = false
        // vogliamo ricaricare l'utente connesso, ma non registrare un nuovo accesso
        this.loginService.newUserAccess = false;
        console.log("LoginGuard - loginMethod: ", this.loginService.loginMethod);
        console.log("LoginGuard - impersonateUser(): ", this.loginService.getImpersonateUser());
        console.log("LoginGuard - aziendaImpersonateUser()(): ", this.loginService.getAziendaImpersonateUser());
        if (this.loginService.loginMethod === LoginType.SSO || this.loginService.loginMethod === LoginType.Local) {
          // tslint:disable-next-line:max-line-length
          this.loginService
            .login(
              this.loginService.loginMethod,
              this.loginService.getImpersonateUser(),
              null,
              null,
              this.loginService.getAziendaImpersonateUser(),
              this.loginService.passToken,
              this.loginService.code,
              this.loginService.idToken
            )
            .subscribe((utente: Utente) => {
              console.log("LoginGuard - new utente: ", utente);
              this.loginService.setLoggedUser$(utente, true);
            });
        }
        sessionStorage.setItem("reloadLoggedUser", "false");
        // eliminazione dalla session storage dell'utente impersonato
        console.log("setto impersonatedUser a '' ");
        this.loginService.setimpersonatedUser(null, null, null);
      }
      if (this.loginConfig.logoutType !== LogoutType.DISABLED) {
        // tslint:disable-next-line:max-line-length
        this.sessionManager.setExpireTokenOnIdle(
          this.loginConfig.sessionExpireSeconds,
          this.loginConfig.pingInterval,
          this.loginConfig.logoutRedirectRoute,
          this.loginConfig.logoutType
        );
      }
      return true;
    }
  }
}
