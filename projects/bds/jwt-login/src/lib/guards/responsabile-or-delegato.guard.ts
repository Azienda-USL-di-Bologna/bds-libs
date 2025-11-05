import { Injectable } from "@angular/core";
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from "@angular/router";
import { Observable } from "rxjs";
import { JwtLoginService } from "../jwt-login.service";
import { filter, map, take, tap } from "rxjs/operators";

@Injectable({
  providedIn: "root",
})
export class ResponsabileOrDelegatoGuard implements CanActivate {
  constructor(private loginService: JwtLoginService, private router: Router) {}

  canActivate(next: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {
    return this.loginService.loggedUser$.pipe(
      filter((loggedUser) => !!loggedUser),
      take(1),
      map((loggedUser) => this.hasRequiredPermissions(loggedUser)),
      tap((hasPermission) => {
        if (!hasPermission) {
          this.router.navigate(["/homepage"]);
        }
      })
    );
  }

  private hasRequiredPermissions(loggedUser: any): boolean {
    const codiciAziende = loggedUser.getUtente()?.codiciAziendeWherePersonaIsResponsabileOrDelegatoDiResponsabile;
    return Array.isArray(codiciAziende) && codiciAziende.length > 0;
  }
}
