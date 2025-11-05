import { Injectable } from "@angular/core";
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from "@angular/router";
import { Observable } from "rxjs";
import { filter, map, take, tap } from "rxjs/operators";
import { JwtLoginService } from "../jwt-login.service";

// RoleGuard corretta
@Injectable({
  providedIn: "root",
})
export class RoleGuard implements CanActivate {
  constructor(private loginService: JwtLoginService, private router: Router) {}

  canActivate(next: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {
    return this.loginService.loggedUser$.pipe(
      filter((loggedUser) => !!loggedUser),
      take(1), // Auto-completa dopo la prima emissione
      map((loggedUser) => {
        const roles = next.data["roles"] as Array<string>;
        if (!roles || roles.length === 0) {
          return true; // Nessun ruolo richiesto
        }

        // Verifica se l'utente ha almeno uno dei ruoli richiesti
        return roles.some((role) => loggedUser.hasRole(role));
      }),
      tap((hasPermission) => {
        if (!hasPermission) {
          this.router.navigate(["/homepage"]);
        }
      })
    );
  }
}
