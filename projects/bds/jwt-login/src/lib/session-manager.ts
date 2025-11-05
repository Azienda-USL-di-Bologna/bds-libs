import { BehaviorSubject, Subject, Observable } from "rxjs";
import { DEFAULT_INTERRUPTSOURCES, Idle, AutoResume } from "@ng-idle/core";
import { Keepalive } from "@ng-idle/keepalive";
import { Router } from "@angular/router";
import { Injectable, EventEmitter } from "@angular/core";
import { JwtLoginService } from "./jwt-login.service";
import { HttpClient } from "@angular/common/http";
import { getInternautaUrl, BaseUrlType } from "@bds/internauta-model";

export enum LogoutType {
  SSO_SYNC = "SSO_SYNC",
  LOCAL = "LOCAL",
  DISABLED = "DISABLED",
}

enum IdleState {
  NOT_STARTED = 0,
  STARTED = 1,
  TIMEOUT = 2,
  ERROR = 3,
}

@Injectable({
  providedIn: "root",
})
export class SessionManager {
  public idleState: IdleState = IdleState.NOT_STARTED;
  public timedOut = false;
  public lastPing?: Date = null;
  private idleSetted = false;
  private logoutType: LogoutType;
  private _ssoSessionExpired: Subject<boolean> = new Subject();
  // private myLastInterruptMillis: number;
  // private lastInterruptSent: number;
  constructor(
    private idle: Idle,
    private keepalive: Keepalive,
    private http: HttpClient,
    private loginService: JwtLoginService
  ) {}

  public setExpireTokenOnIdle(idleSeconds: number, pingInterval: number, logoutRedirectRoute: string, logoutType: LogoutType) {
    if (!this.idleSetted) {
      const refreshSessionInternautaUrl = this.loginService.getRefreshSessionInternautaUrl();
      const mainApp: boolean = this.loginService.getMainApp();

      this.logoutType = logoutType;

      // se sso mettere 8 ore
      if (logoutType === LogoutType.SSO_SYNC) {
        console.log("SSO");
        this.idle.setIdle(10);
      } else {
        console.log("LOCAL");
        this.idle.setIdle(idleSeconds);
      }

      // sets a timeout period of 5 seconds. after 10 seconds of inactivity, the user will be considered timed out.
      this.idle.setTimeout(28800);
      // sets the default interrupts, in this case, things like clicks, scrolls, touches to the document
      this.idle.setInterrupts(DEFAULT_INTERRUPTSOURCES);

      // idle.onIdleEnd.subscribe(() => this.idleState = 'No longer idle.');

      // this.idle.onIdleStart.subscribe(() => {});

      this.idle.onIdleEnd.subscribe(() => {
        // console.log("No longer Idle");

        if (this.idleState === IdleState.TIMEOUT) {
          this.idleState = IdleState.STARTED;
          // tslint:disable-next-line:max-line-length
        } else if (pingInterval > 0 && window.location.hostname !== "localhost") {
          this.doPing(refreshSessionInternautaUrl, mainApp);
        }
      });

      this.idle.onTimeout.subscribe(() => {
        // sessionStorage.removeItem("token");
        // sessionStorage.removeItem("userinfo");

        if (logoutType === LogoutType.LOCAL) {
          this.loginService.logout(logoutRedirectRoute, true);
        }

        // console.log("sessione scaduta!");
        this.idleState = IdleState.TIMEOUT;
        this.timedOut = true;
        this.idleSetted = false;

        this.reset();
      });

      if (pingInterval && pingInterval > 0 && window.location.hostname !== "localhost") {
        // sets the ping interval
        this.keepalive.interval(pingInterval);
        this.keepalive.onPing.subscribe(() => {
          if (this.idleState !== IdleState.ERROR) {
            this.doPing(refreshSessionInternautaUrl, mainApp);
          }
        });
      }

      this.reset();

      this.idleState = IdleState.STARTED;
      this.idleSetted = true;
    }
  }

  public get onTimeOutWarning(): EventEmitter<number> {
    return this.idle.onTimeoutWarning;
  }

  public get onIdleEnd(): EventEmitter<any> {
    return this.idle.onIdleEnd;
  }

  public get onIdleStart(): EventEmitter<any> {
    return this.idle.onIdleStart;
  }

  private isTimePassed(start: number, end: number, millis: number): boolean {
    return end - start >= millis;
  }

  public reset() {
    this.idle.watch();
    this.timedOut = false;
  }

  public getLogoutType(): LogoutType {
    return this.logoutType;
  }

  public get ssoSessionExpired$(): Observable<boolean> {
    return this._ssoSessionExpired.asObservable();
  }

  /**
   * sveglia la sessione Shibboleth e notifica al backend internauta che non siamo in IDLE
   * (chiamando la servlet all'indirizzo refreshSessionInternautaUrl)
   * @param refreshSessionInternautaUrl
   */
  public doPing(refreshSessionInternautaUrl: string, mainApp: boolean) {
    this.http.head(window.location.href).subscribe(
      () => {
        this.lastPing = new Date();
        // se è l'applicazione principale (scrivania) fa il refresh su anche sul backend internauta
        if (mainApp) {
          const logoutUrl = getInternautaUrl(BaseUrlType.Logout);
          this.http.get(refreshSessionInternautaUrl + "?redirectUrl=" + logoutUrl).subscribe(
            () => {},
            (error) => {
              console.log("errore nella chiamata refresh a internauta");
            }
          );
        }
      },
      (error) => {
        if (this.idleState !== IdleState.ERROR) {
          // console.log("IDLE: ", this.idleState);
          this.idleState = IdleState.ERROR;
          this._ssoSessionExpired.next(true);
          // this.loginService.logout(logoutRedirectRoute, true);
          // window.location.reload();
        }
      }
    );
  }
}
