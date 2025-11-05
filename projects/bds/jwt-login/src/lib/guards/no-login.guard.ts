import { Inject, Injectable } from "@angular/core";
import { ActivatedRouteSnapshot, RouterStateSnapshot, Router } from "@angular/router";
import { Observable } from "rxjs";
import { JWTModuleConfig } from "../jwt-login-module-config";
import { JwtLoginService } from "../jwt-login.service";

@Injectable()
export class NoLoginGuard  {
  constructor(
    @Inject("loginConfig") private loginConfig: JWTModuleConfig,
    private router: Router,
    private loginService: JwtLoginService
  ) {}

  public canActivate(next: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> | Promise<boolean> | boolean {
    if (!this.loginService.token) {
      return true;
    } else {
      this.router.navigate([this.loginConfig.homeComponentRoute]);
      return false;
    }
  }
}
