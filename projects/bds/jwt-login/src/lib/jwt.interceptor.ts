import { HttpEvent, HttpRequest, HttpHandler, HttpInterceptor, HttpErrorResponse } from "@angular/common/http";
import { Observable, EMPTY, throwError } from "rxjs";
import { JwtLoginService } from "./jwt-login.service";
import { Injectable, Inject } from "@angular/core";
import { Router } from "@angular/router";
import { catchError } from "rxjs/operators";
import { JWTModuleConfig } from "./jwt-login-module-config";
import { KrintHeaders } from "@bds/common-tools";

@Injectable()
export class JwtInterceptor implements HttpInterceptor {
  constructor(
    @Inject("loginConfig") private loginConfig: JWTModuleConfig,
    private loginService: JwtLoginService,
    private router: Router
  ) {}

  public static getToken(): string {
    // console.log("getToken() : " + JSON.stringify(sessionStorage.getItem("token")));
    return sessionStorage.getItem("token");
  }

  public intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // const token = JwtInterceptor.getToken();
    const token = this.loginService.token;

    if (token) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
          Application: this.loginConfig.applicazione,
        },
      });
    }

    if (
      !request.headers.get("krint") &&
      (request.method === "POST" || request.method === "PUT" || request.method === "PATCH" || request.method === "DELETE")
    ) {
      const defaultKrintHeaders: KrintHeaders = {
        logga: true,
      };
      request = request.clone({
        setHeaders: {
          krint: window.btoa(JSON.stringify(defaultKrintHeaders)),
        },
      });
    }

    return next.handle(request).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.status === 401) {
          this.loginService.clearSession();
          this.loginService.redirectTo = this.router.url;
          sessionStorage.setItem("redirectTo", this.loginService.redirectTo);
          this.router.navigateByUrl(this.loginConfig.loginComponentRoute);
          return EMPTY;
        } else {
          return throwError(err);
        }
      })
    );
    //     map(err => {
    //       let message: string;
    //        //this.toastr.error(`${message}`, "Application Error");
    //        throwError("errore");
    //     })
    //   );
    // catchError(err) => {
    //     // (event: any) => {
    //     //     console.log("TOKEN VALID NO ERROR");
    //     //     if(event instanceof HttpResponse){
    //     //         console.log("TOKEN VALID");
    //     //     // if the token is valid
    //     //     }
    //     // },
    //     // (err: any) => {
    //         console.log("TOKEN NOT VALID ERROR");
    //         // if the token has expired.
    //         if(err instanceof HttpErrorResponse){
    //             if(err.status === 401){
    //                 console.log("TOKEN NOT VALID");
    //                 // this is where you can do anything like navigating
    //             }
    //             this.router.navigateByUrl('/login');
    //         }
    //     }
    // );
    // )
  }
}
