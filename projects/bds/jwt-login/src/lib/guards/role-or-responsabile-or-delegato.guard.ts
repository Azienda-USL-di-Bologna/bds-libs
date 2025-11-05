import { Injectable } from "@angular/core";
import { ActivatedRouteSnapshot, CanActivate, Router } from "@angular/router";
import { filter, map, Observable, take, tap } from "rxjs";
import { JwtLoginService } from "../jwt-login.service";

@Injectable({
  providedIn: "root",
})
export class RoleOrResponsabileOrDelegatoGuard implements CanActivate {
  constructor(private loginService: JwtLoginService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean> {
    return this.loginService.loggedUser$.pipe(
      filter((loggedUser) => !!loggedUser),
      take(1),
      map((loggedUser) => {
        // Verifica ruoli
        const hasRole = this.checkRoles(loggedUser, route.data["roles"]);

        // Verifica responsabile/delegato
        const isResponsabile = this.checkResponsabile(loggedUser);

        // Logica OR
        return hasRole || isResponsabile;
      }),
      tap((hasPermission) => {
        // Solo UNA navigazione, alla fine, se fallisce
        if (!hasPermission) {
          this.router.navigate(["/homepage"]);
        }
      })
    );
  }

  private checkRoles(loggedUser: any, roles: Array<string>): boolean {
    if (!roles || roles.length === 0) return true;
    return roles.some((role) => loggedUser.hasRole(role));
  }

  private checkResponsabile(loggedUser: any): boolean {
    const codiciAziende = loggedUser.getUtente()?.codiciAziendeWherePersonaIsResponsabileOrDelegatoDiResponsabile;
    return Array.isArray(codiciAziende) && codiciAziende.length > 0;
  }
}
