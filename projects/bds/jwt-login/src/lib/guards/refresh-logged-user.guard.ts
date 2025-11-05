import { Injectable } from "@angular/core";
import { ActivatedRouteSnapshot, RouterStateSnapshot, Router, ActivatedRoute } from "@angular/router";
import { Observable } from "rxjs";
import { JwtLoginService } from "../jwt-login.service";
import { UtilityFunctions } from "../utility-functions";
import { Utente } from "@bds/internauta-model";

@Injectable()
export class RefreshLoggedUserGuard {
  constructor(private router: Router, private loginService: JwtLoginService, private route: ActivatedRoute) {}

  public canActivate(next: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> | Promise<boolean> | boolean {
    console.log("RefreshLoggedUserGuard - this.loginService.token: ", this.loginService.token);
    // debugger;
    if (!this.loginService.token) {
      const tokenString: string = sessionStorage.getItem("token");
      console.log("tokenString: ", tokenString);
      if (tokenString && tokenString !== "") {
        this.loginService.token = tokenString;
      }
      const loginMethodString: string = sessionStorage.getItem("loginMethod");
      if (loginMethodString && loginMethodString !== "") {
        this.loginService.loginMethod = UtilityFunctions.getLoginTypeFromSessionStorageString(loginMethodString);
      }
      const redirectToString: string = sessionStorage.getItem("redirectTo");
      if (redirectToString && redirectToString !== "") {
        this.loginService.redirectTo = redirectToString;
      }

      const reloadLoggedUserString = sessionStorage.getItem("reloadLoggedUser");
      console.log("RefreshLoggedUserGuard - reloadLoggedUser: ", reloadLoggedUserString);
      const reloadLoggedUserIsFalse = reloadLoggedUserString === "false";
      if (reloadLoggedUserIsFalse) {
        const loggedUserString: string = sessionStorage.getItem("loggedUser");
        if (loggedUserString && loggedUserString !== "") {
          const loggedUser: Utente = UtilityFunctions.buildLoggedUser(JSON.parse(loggedUserString));
          console.log("RefreshLoggedUserGuard - new utente: ", loggedUser);
          this.loginService.setLoggedUser$(loggedUser);
        }
      }
      const newUserAccessString: string = sessionStorage.getItem("newUserAccess");
      if (newUserAccessString) {
        this.loginService.newUserAccess = newUserAccessString === "true";
      } else {
        this.loginService.newUserAccess = true;
      }
    }
    return true;
  }
}
