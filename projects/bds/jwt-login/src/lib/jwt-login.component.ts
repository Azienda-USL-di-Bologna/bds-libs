import { Component, OnInit, Inject, OnDestroy } from "@angular/core";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Router, ActivatedRoute } from "@angular/router";
import { NgForm } from "@angular/forms";
import { JwtLoginService } from "./jwt-login.service";
import { JWTModuleConfig } from "./jwt-login-module-config";
import { LoginType } from "./utility-functions";

@Component({
    selector: "lgn-jwt-login",
    templateUrl: "./jwt-login.component.html",
    styleUrls: ["./jwt-login.component.scss"],
    standalone: false
})
export class JwtLoginComponent implements OnInit, OnDestroy {
  private loginURL: string;

  public errorMessage = "";
  public showLoading = true;
  public showLoginMask = false;
  public showErrorLogin = false;
  public impersonatedUser: string;
  public aziendaImpersonatedUser: string;
  public realUser: string;
  public passToken: string;

  constructor(
    public httpClient: HttpClient,
    private router: Router,
    private loginService: JwtLoginService,
    @Inject("loginConfig") private loginConfig: JWTModuleConfig
  ) {
    console.log("constructor() JwtLoginComponent");
  }

  public ngOnInit() {
    console.log("onInit() JwtLoginComponent");
    // setting degli URL host e porta per effettuare il login
    if (this.loginConfig.loginURL) {
      this.loginURL = this.loginConfig.loginURL;
    } else {
      const hostname: string = window.location.hostname;
      const port: string = hostname === "localhost" ? ":" + this.loginConfig.localhostPort : ":443";
      this.loginURL = window.location.protocol + "//" + hostname + port + this.loginConfig.relativeURL;
    }
    // console.log("stampo impersonatedUser", sessionStorage.getItem("impersonatedUser"));

    // controllo se deve essere effettuato il login con il cambia utente oppure un login "normale"
    this.impersonatedUser = this.loginService.getImpersonateUser();
    this.aziendaImpersonatedUser = this.loginService.getAziendaImpersonateUser();
    this.realUser = this.loginService.getRealUser();
    this.passToken = this.loginService.passToken;
    console.log("onInit() JwtLoginComponent passtoken: ", this.passToken);
    if (this.impersonatedUser) {
      // effettua il login passando l'utente impersonato
      console.log("impersonatedUser: ", this.impersonatedUser, " aziendaImpersonatedUser", this.aziendaImpersonatedUser);
      console.log("sto per eseguire il doLogin per cambio utente...");
      this.doLogin(this.impersonatedUser, this.aziendaImpersonatedUser, this.passToken, null);
      // eliminazione dalla session storage dell'utente impersonato
      // console.log("setto impersonatedUser a '' ");
      // this.loginService.setimpersonatedUser(null, null);
      this.loginService.isUserImpersonated = true;
    } else {
      console.log("sto per eseguire il doLogin senza cambio utente...");
      this.doLogin(null, null, this.passToken, this.loginService.code, this.loginService.idToken);
    }
    //   this.route.queryParams.subscribe((params: Params) => {
    //     console.log("dentro subscribe, ", params.hasOwnProperty('impersonatedUser'));

    //       console.log("chiamo login");
    //       console.log(params['impersonatedUser']);
    //       if (params.hasOwnProperty('impersonatedUser')) {

    //         //this.loginService.redirectTo = "/scrivania";
    //         this.loginService.clearSession();
    //         delete params['impersonatedUser'];
    //         this.doLogin(params['impersonatedUser']);
    //       } else {
    //         this.doLogin();
    //       }
    //  });
  }

  // effettua il login: se impersonatedUser != null allora si sta facendo il cambia utente
  public doLogin(impersonatedUser: string = null, idAzienda: string = null, passToken: string, code: string, idToken: string = null) {
    // prova a fare login usando SSO
    this.loginService.login(LoginType.SSO, impersonatedUser, null, null, idAzienda, passToken, code, idToken).subscribe(
      (utente) => {
        // mostra form per login in POST
        this.showLoginMask = false;
        this.execRedirect();
        console.log("Login effettuato nella doLogin. ImpersontedUser: " + impersonatedUser, utente);
        if (utente) {
          this.loginService.setLoggedUser$(utente);
        }
      },
      (err: HttpErrorResponse) => {
        this.showLoading = false;
        // mostra il form per fare il login in POST
        // if (err.status === 422 && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")) {
        if (err.status === 422) {
          // torno 422 se il login con shibboleth non è attivo oppure è attivo, ma non si riesce ad autenticare
          this.showErrorLogin = false;
          this.showLoginMask = true;
        } else {
          this.showErrorLogin = true;
          this.showLoginMask = false;
        }
      }
    );
  }

  // effettua il login in POST con i dati compilati nel form presentato all'utente
  public loginPost(form: NgForm) {
    this.errorMessage = "";

    // tslint:disable-next-line:max-line-length
    this.loginService
      .login(LoginType.Local, form.value.username, form.value.password, form.value.realUser, null, this.passToken, null)
      .subscribe(
        (utente) => {
          this.execRedirect();
          this.loginService.setLoggedUser$(utente);
        },
        (err) => {
          this.errorMessage = "Errore: credenziali errate o utente non abilitato";
        }
      );
  }

  // esegui il redirect
  private execRedirect() {
    const redirectTo: string = this.loginService.redirectTo;
    if (redirectTo) {
      sessionStorage.removeItem("redirectTo");
      this.router.navigateByUrl(redirectTo);
    } else {
      this.router.navigate([this.loginConfig.homeComponentRoute], {
        queryParams: { reset: true },
      });
    }
  }

  ngOnDestroy() {
    console.log("onDestroy() JwtLoginComponent");
  }
}
