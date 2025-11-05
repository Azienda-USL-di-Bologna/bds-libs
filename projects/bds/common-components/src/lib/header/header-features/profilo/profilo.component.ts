import { Component, OnDestroy, OnInit } from "@angular/core";
import { BaseUrlType, CUSTOM_SERVER_METHODS, getInternautaUrl, Persona, Utente } from "@bds/internauta-model";
import { DynamicDialogConfig } from "primeng/dynamicdialog";
import { ConfigurazioneService, MODULI_RUOLO, PersonaService } from "@bds/internauta-model";
import { ParametroAziende } from "@bds/internauta-model";
import { HeaderFeaturesConfig } from "../header-features-config";
import { Subscription } from "rxjs";
import { JwtLoginService } from "@bds/jwt-login";
import { MasterjobsUtilsService } from "../../../masterjobs/masterjobs-utils.service";
import { ProgressSpinnerModule } from "primeng/progressspinner";

@Component({
    selector: "prp-profilo",
    templateUrl: "./profilo.component.html",
    styleUrls: ["./profilo.component.scss"],
    standalone: false
})
export class ProfiloComponent implements OnInit, OnDestroy {
  public showSmartWorkingButton: boolean = false;
  public showSmartWorkingPopup: boolean = false;
  public noAttiveAziende: boolean = false;
  public showImpostazioniFirmaPopup: boolean = false;
  public accessibile: boolean = false;
  private subscribtion: Subscription[] = [];
  private listIdAziendeSmartWorking = [];
  public utente: Utente;
  public workingObjectNumber: number = 0;
  public workingObjectsLoading = false;

  constructor(
    public config: DynamicDialogConfig,
    private loginService: JwtLoginService,
    private configurazioneService: ConfigurazioneService,
    private personaService: PersonaService,
    private masterjobsUtilsService: MasterjobsUtilsService
  ) {}

  profilo = {} as ProfiloUtente;

  ngOnInit() {
    this.utente = this.config.data;
    this.profilo.nome = this.utente.idPersona.nome;
    this.profilo.cognome = this.utente.idPersona.cognome;
    this.profilo.email = this.utente.email;
    this.profilo.codiceFiscale = this.utente.idPersona.codiceFiscale;
    this.profilo.telefono = this.utente.telefono ? this.utente.telefono : "";
    this.profilo.accessibile = this.utente.idPersona.accessibilita;
    console.log(this.utente);
    console.log(this.profilo.accessibile);
    this.profilo.aziende = [];
    this.utente.aziendeAttive.forEach((azienda) => {
      this.profilo.aziende.push(azienda.nome);
    });
    this.profilo.ruoli = [];
    this.utente.mappaRuoli[MODULI_RUOLO.GENERALE].forEach((ruolo) => {
      const _ruolo = ruolo.nomeBreve + " (" + ruolo.nome + ")";
      if (this.profilo.ruoli.indexOf(_ruolo) === -1) {
        this.profilo.ruoli.push(_ruolo);
      }
    });
    this.loadAziendeSmartWorking();
    this.loadWorkingObjcetsNumber();
  }

  public save(event: any) {
    console.log(event);
    const checked: boolean = event.checked;
    const persona: Persona = new Persona();
    persona.version = this.utente.idPersona.version;
    persona.accessibilita = checked;

    this.subscribtion.push(
      this.personaService.patchHttpCall(persona, this.utente.idPersona.id).subscribe(
        (res) => {
          console.log(res);
          this.utente.idPersona.version = res.version;
          this.profilo.accessibile = res.accessibilita;
          this.utente.idPersona.accessibilita = res.accessibilita;
          this.loginService.setLoggedUser$(this.utente, true);
        },
        (err) => {
          console.log("la chiamata è fallita", err);
        }
      )
    );
  }

  public showSmartWorkingPopupDialog() {
    if (this.profilo.aziende.length === 0) {
      this.showSmartWorkingPopup = false;
      this.noAttiveAziende = true;
    } else {
      this.showSmartWorkingPopup = true;
    }
  }

  private loadAziendeSmartWorking() {
    this.subscribtion.push(
      this.configurazioneService
        .getParametriAziende("centriDiGestioneSmartWorking", null, null)
        .subscribe((parametriAziende: ParametroAziende[]) => {
          console.log("parametriAziende", parametriAziende);
          parametriAziende.forEach((pa) => {
            pa.idAziende.forEach((a: number) => {
              this.listIdAziendeSmartWorking.push(a);
            });
          });
          this.showSmartWorkingButton = this.utente.aziende.some((a) => this.listIdAziendeSmartWorking.indexOf(a.id) > -1);
        })
    );
  }

  public loadWorkingObjcetsNumber() {
    this.workingObjectsLoading = true;
    this.subscribtion.push(
      this.masterjobsUtilsService
        .getWorkingObjectsNumber(this.utente.idPersona.id.toString(), "Persona")
        .subscribe((res: number) => {
          this.workingObjectNumber = res;
          this.workingObjectsLoading = false;
        })
    );
  }

  public scaricaFrimaJR() {
    const config: HeaderFeaturesConfig = new HeaderFeaturesConfig();
    window.open(config.FIRMAJR_URL);
  }

  public scaricaFirmaJNJ() {
    const config: HeaderFeaturesConfig = new HeaderFeaturesConfig();
    const url = getInternautaUrl(BaseUrlType.FirmaJNJ) + "/" + CUSTOM_SERVER_METHODS.downloadJnJClientSetup;
    window.open(url);
  }

  ngOnDestroy() {
    this.subscribtion.forEach((sub) => sub.unsubscribe());
    this.subscribtion = [];
  }
}

interface ProfiloUtente {
  nome: string;
  cognome: string;
  email: string;
  codiceFiscale: string;
  telefono: string;
  aziende: string[];
  ruoli: string[];
  accessibile: boolean;
}
