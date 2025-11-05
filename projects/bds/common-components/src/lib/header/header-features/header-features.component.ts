import Aura from "@primeuix/themes/aura";
import Lara from "@primeuix/themes/lara";
import Material from "@primeuix/themes/material";
import Nora from "@primeuix/themes/nora";
import { HeaderFeaturesConfig } from "./header-features-config";
import { Component, OnInit, Input } from "@angular/core";
import { UtenteUtilities, JwtLoginService, LoginType, SessionManager, LogoutType } from "@bds/jwt-login";
import { DialogService } from "primeng/dynamicdialog";
import { MenuItem, MessageService, ConfirmationService } from "primeng/api";
import { BaseUrlType, CUSTOM_SERVER_METHODS, Utente, getInternautaUrl } from "@bds/internauta-model";
import { ProfiloComponent } from "./profilo/profilo.component";
import { Subscription } from "rxjs";
import { BabelBlueDefault, BabelPurpleDefault, PalettaDiBlu, PalettaDiPurple } from "../../themes/presets-customization";
import { definePreset, updatePreset, updatePrimaryPalette } from "@primeuix/themes";

@Component({
  selector: "header-features",
  templateUrl: "./header-features.component.html",
  styleUrls: ["./header-features.component.scss"],
  standalone: false,
})
export class HeaderFeaturesComponent implements OnInit {
  public utenteConnesso: UtenteUtilities;
  public itemsMenu: MenuItem[] = [];
  public cambioUtentePopupVisibile = false;
  public inviaSegnalazionePopupVisibile = false;
  private _addToMenu: MenuItem[] = [];
  private onTimeOutWarningSubscribbed = false;
  private onSSOSessionExpiredSubscribbed = false;
  private subscriptions: Subscription[] = [];
  public hasPermessoAvatar: boolean;
  private actualRoute: string;
  public openedScrivania: boolean;
  public noAttiveAziende: boolean = false;
  public darkmodeIcon = "pi pi-sun";
  public colorBabel = {
    primary: {
      background: "#936",
      hover: {
        background: "#936",
        border: {
          color: "#936",
        },
      },
      border: {
        color: "#936",
      },
    },
  };

  public _params: HeaderFeaturesConfig;
  @Input("params")
  set params(params: HeaderFeaturesConfig) {
    if (params !== undefined) {
      this._params = params;
      if (this.utenteConnesso) {
        this.buildMenu();
      }
    }
  }

  @Input("addToMenu")
  set addToMenu(addToMenu: MenuItem[]) {
    if (addToMenu !== undefined) {
      this._addToMenu = addToMenu;
      if (this.utenteConnesso && this._params) {
        this.buildMenu();
      }
    }
  }

  constructor(
    private loginService: JwtLoginService,
    private sessionManager: SessionManager,
    public dialogService: DialogService,
    public messageService: MessageService,
    public confirmationService: ConfirmationService
  ) {}

  ngOnInit() {
    this.loginService.loggedUser$.subscribe((utente: UtenteUtilities) => {
      if (utente) {
        this.utenteConnesso = utente;
        this.hasPermessoAvatar = this.utenteConnesso.getUtente().hasPermessoAvatar;
        if (this.utenteConnesso.getUtente().idPersona.codiceFiscale === "GSLFNC89A05G224Y") {
          //this.toggleDarkMode();
        }
        // const jsonParametri = utente.getUtente().aziendaLogin.parametri;
        // this.logoutUrlTemplate = jsonParametri["logoutUrl"] as string;
        this.buildMenu();
        // tslint:disable-next-line: max-line-length
        if (!!this._params.logoutWarning && !this.onTimeOutWarningSubscribbed) {
          this.subscriptions.push(
            this.sessionManager.onTimeOutWarning.subscribe((countdown: number) => {
              if (this.sessionManager.getLogoutType() && this.sessionManager.getLogoutType() === LogoutType.LOCAL) {
                this.messageService.clear("logoutWarning");
                this.messageService.add({
                  severity: "warn",
                  summary: "Attenzione",
                  detail: `Uscita tra ${countdown} secondi...`,
                  key: "logoutWarning",
                  sticky: true,
                  closable: true,
                });
              }
            })
          );
          this.subscriptions.push(
            this.sessionManager.onIdleEnd.subscribe(() => {
              this.messageService.clear("logoutWarning");
            })
          );
          this.onTimeOutWarningSubscribbed = true;
        }

        // tslint:disable-next-line: max-line-length
        if (!this.onSSOSessionExpiredSubscribbed) {
          this.subscriptions.push(
            this.sessionManager.ssoSessionExpired$.subscribe((sessioneExpired: boolean) => {
              if (
                sessioneExpired &&
                this.sessionManager.getLogoutType() &&
                this.sessionManager.getLogoutType() === LogoutType.SSO_SYNC
              ) {
                this.loginService.logout(null);
                // this.confirmationService.confirm({
                //   header: "Attenzione",
                //   message: "La sessione è scaduta. La pagina sarà ricaricata e potresti dover inserire nuovamente le credenziali",
                //   key: "ssoSessionExpiredWarning",
                //   rejectVisible: false,
                //   acceptLabel: "OK",
                //   accept: () => {
                //     window.location.reload();
                //   }
                // });
              }
            })
          );
          this.onSSOSessionExpiredSubscribbed = true;
        }
      }
    });
    // extrat the path; needed to show the button for Grigione solo su scrivania
    this.actualRoute = window.location.pathname;

    this.openedScrivania =
      this.actualRoute.search("scrivania") !== -1 || this.actualRoute.search("attivita") !== -1 ? true : false;
  }

  buildMenu() {
    console.log("PARAMS = ", this._params);
    this.itemsMenu = [];
    if (this._params.showProfilo) {
      this.itemsMenu.push({
        label: "Profilo utente",
        icon: "pi pi-fw pi-user-plus",
        command: () => {
          this.showSettings(ProfiloComponent, "Profilo utente", "62.5rem", "43.75rem", this.utenteConnesso.getUtente());
        },
      });
    }
    if (this._params.showManuale) {
      this.itemsMenu.push({
        label: "Manuale",
        icon: "pi pi-fw pi-info-circle slide-icon",
        command: () => {
          window.open(this._params.BABELMAN_URL);
        },
      });
    }
    if (this._params.showManuale) {
      const url = getInternautaUrl(BaseUrlType.FirmaJNJ) + "/" + CUSTOM_SERVER_METHODS.downloadJnJClientSetup;
      this.itemsMenu.push({
        label: "Scarica firma JNJ",
        icon: "pi pi-fw pi-info-circle slide-icon",
        command: () => {
          window.open(url);
        },
      });
    }
    if (this._params.showCambioUtente && !this.utenteConnesso.isUserChanged()) {
      if (
        this.utenteConnesso.isSD() ||
        this.utenteConnesso.isCI() ||
        this.utenteConnesso.isCA() ||
        this.utenteConnesso.getUtente().hasPermessoAvatar
      ) {
        this.itemsMenu.push({
          label: "Cambia utente",
          icon: "pi pi-fw pi-sign-in",
          command: () => {
            this.onCambioUtenteClick();
          },
        });
      }
    }
    if (this._params.showInviaSegnalazione) {
      this.itemsMenu.push({
        label: "Invia segnalazione",
        icon: "pi pi-fw pi-comment",
        command: () => {
          if (this.utenteConnesso.getUtente().aziendeAttive.length === 0) {
            this.inviaSegnalazionePopupVisibile = false;
            this.noAttiveAziende = true;
          } else {
            this.inviaSegnalazionePopupVisibile = true;
          }
        },
      });
    }
    this.itemsMenu.push(...this._addToMenu);
  }

  onLogout() {
    this.loginService.logout(this._params.logoutRedirectRoute);
  }

  onCambioUtenteClick() {
    this.cambioUtentePopupVisibile = true;
  }

  public onCambioUtente(utente: Utente): void {
    console.log("header onCambioUtente");
    this.cambioUtentePopupVisibile = false;

    if (utente) {
      let url = "''";

      let user: string;
      let realUser: string;
      user = utente.idPersona.codiceFiscale;
      realUser = this.utenteConnesso.getUtente().idPersona.codiceFiscale;
      /*
      if (this.loginService.loginMethod === LoginType.SSO) {
        user = utente.idPersona.codiceFiscale;
        realUser = this.utenteConnesso.getUtente().idPersona.codiceFiscale;
      } else {
        user = utente.username;
        realUser = this.utenteConnesso.getUtente().username;
      }
      */
      if (window.location.href.indexOf("?") >= 0) {
        // tslint:disable-next-line:max-line-length
        url =
          window.location.href.toString() +
          "&impersonatedUser=" +
          user +
          "&realUser=" +
          realUser +
          "&aziendaImpersonatedUser=" +
          utente.idAzienda.id;
      } else {
        // tslint:disable-next-line:max-line-length
        url =
          window.location.href.toString() +
          "?impersonatedUser=" +
          user +
          "&realUser=" +
          realUser +
          "&aziendaImpersonatedUser=" +
          utente.idAzienda.id;
      }
      this.loginService.buildInterAppUrl(url, false, false, true, true, false).subscribe((openedUrl: string) => {
        console.log("urlAperto:", openedUrl);
      });
      // window.open(url, "_blank");
    }
  }

  showSettings(component, header, width, height, data) {
    const ref = this.dialogService.open(component, {
      data: data,
      header: header,
      width: width,
      height: height,
      styleClass: "dialog-class",
      contentStyle: { "max-height": "46.875rem", "min-height": "15.625rem", overflow: "auto", height: height },
      closable: true,
    });
  }

  doNothingNodeClick(event: any) {
    if (event && event.originalEvent) {
      event.preventDefault();
    }
  }

  public toggleDarkMode() {
    const element = document.querySelector("html");
    element.classList.toggle("p-dark");
    if (this.darkmodeIcon === "pi pi-sun") {
      this.darkmodeIcon = "pi pi-moon";
    } else {
      this.darkmodeIcon = "pi pi-sun";
    }
  }

  private actualPalette = "Blu";
  private actualPreset = "Nora";
  private actualPresetCustomization = BabelBlueDefault;
  public togglePrimaryColor() {
    switch (this.actualPalette) {
      case "Blu":
        updatePrimaryPalette(PalettaDiPurple);
        this.actualPalette = "RossoBabel";
        this.actualPresetCustomization = BabelPurpleDefault;
        break;
      default:
        updatePrimaryPalette(PalettaDiBlu);
        this.actualPalette = "Blu";
        this.actualPresetCustomization = BabelBlueDefault;
        break;
    }
  }

  public toggleStyle() {
    switch (this.actualPreset) {
      case "Nora":
        updatePreset(definePreset(Lara, this.actualPresetCustomization));
        this.actualPreset = "Lara";
        break;
      case "Lara":
        updatePreset(definePreset(Aura, this.actualPresetCustomization));
        this.actualPreset = "Aura";
        break;
      case "Aura":
        updatePreset(definePreset(Material, this.actualPresetCustomization));
        this.actualPreset = "Material";
        break;
      default:
        updatePreset(definePreset(Nora, this.actualPresetCustomization));
        this.actualPreset = "Nora";
        break;
    }
  }
}
