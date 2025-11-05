import { Component, effect, input, Input, OnInit, output } from "@angular/core";
import {
  Allegato,
  BaseUrls,
  BaseUrlType,
  ConfigurazioneService,
  DominioAruba,
  ENTITIES_STRUCTURE,
  FirmePersona,
  FirmePersonaService,
  TipologiaFirma,
} from "@bds/internauta-model";
import { ConfirmationService, MessageService } from "primeng/api";
import { ImpostazioniFirmaService } from "../header/header-features/impostazioni-firma/impostazioni-firma.service";
import { ApplicationMode, JwtLoginService, UtenteUtilities } from "@bds/jwt-login";
import { Subscription } from "rxjs";
import {
  BatchOperation,
  BatchOperationTypes,
  FILTER_TYPES,
  FilterDefinition,
  FiltersAndSorts,
  NextSdrEntity,
  SORT_MODES,
  SortDefinition,
} from "@bds/next-sdr";
import { ExtendedFirmePersona } from "./extendedfirmapersona";
import { PopUpFirmaInternautaService } from "./popup-firma-internauta.service";
import { CommonModule } from "@angular/common";
import { PrimengModule } from "../primeng.module";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { PluginRemotaNamirialModule } from "./plugin-remota-namirial/plugin-remota-namirial.module";
import { PluginRemotaArubaModule } from "./plugin-remota-aruba/plugin-remota-aruba.module";
import { PluginRemotaInfocertModule } from "./plugin-remota-infocert/plugin-remota-infocert.module";
import { InplaceModule } from "primeng/inplace";
import { ImpostazioniFirmaModule } from "../header/header-features/impostazioni-firma/impostazioni-firma.module";

@Component({
  selector: "popup-firma-internauta",
  templateUrl: "./popup-firma-internauta.component.html",
  styleUrl: "./popup-firma-internauta.component.scss",
  imports: [
    CommonModule,
    PrimengModule,
    FormsModule,
    ReactiveFormsModule,
    PluginRemotaNamirialModule,
    PluginRemotaArubaModule,
    PluginRemotaInfocertModule,
    InplaceModule,
    ImpostazioniFirmaModule,
  ],
  providers: [PopUpFirmaInternautaService],
})
export class PopupFirmaInternautaComponent implements OnInit {
  // input signals
  //public mostraPopUpFirma = input.;
  public allegatiDaFirmare = input.required<Allegato[]>();

  // output signals
  public chiudiDialogFirma = output<void>();

  public modofirma: any = "4";
  public mostraProgress: boolean = true;
  public mostraMockupDiFirma: boolean = false;
  public inplaceAttivato: boolean = false;

  private utenteUtilities: UtenteUtilities;
  private subscriptions: Subscription[] = [];
  public firmaPredefinita: ExtendedFirmePersona;
  public dominiAruba: DominioAruba[];
  public firmaSelezionata: ExtendedFirmePersona;
  public showImpostazioniFirmaPopup: boolean = false;
  private _titolo: string;
  public firme: ExtendedFirmePersona[] = [];
  private _idAllegati: number[];
  public idAllegatiDaFirmare: number[];
  public nomeAllegatoDaFirmare: string;
  public _idAzienda: number;
  public _idAttore: number;
  public otpAruba = null;
  public applicationMode: ApplicationMode;

  otp: string;
  password: string;
  username: string;

  public attachmentConfigs: { attachment: Allegato; signatureType: string; disabled: boolean }[] = [];

  /* @Input() set mostraPopUpFirma(mostraPopUpFirma: boolean) {
    this._mostraPopUpFirma = mostraPopUpFirma;
  }

  get mostraPopUpFirma(): boolean {
    return this._mostraPopUpFirma;
  } */

  @Input() set titolo(titolo: string) {
    this._titolo = "Firma l'allegato: " + titolo;
  }

  @Input() set idAllegati(idAllegati: number[]) {
    this._idAllegati = idAllegati;
  }
  get idAllegati(): number[] {
    return this._idAllegati;
  }

  @Input() set idAzienda(idAzienda: number) {
    this._idAzienda = idAzienda;
  }
  get idAzienda(): number {
    return this._idAzienda;
  }

  @Input() set idAttore(idAttore: number) {
    this._idAttore = idAttore;
  }
  get idAttore(): number {
    return this._idAttore;
  }
  get titolo(): string {
    return this._titolo;
  }

  constructor(
    private firmePersonaService: FirmePersonaService,
    private impostazioniFirmaService: ImpostazioniFirmaService,
    private configurazioneService: ConfigurazioneService,
    private messageService: MessageService,
    private popUpFirmaInternuataService: PopUpFirmaInternautaService,
    private loginService: JwtLoginService,
    private confirmationService: ConfirmationService
  ) {
    this.subscriptions.push(
      this.loginService.loggedUser$.subscribe((utenteUtilities: UtenteUtilities) => {
        this.utenteUtilities = utenteUtilities;
        this.applicationMode = utenteUtilities.getApplicationMode();
        this.loadFirmePersona();
      })
    );

    effect(() => {
      const allegati = this.allegatiDaFirmare();
      this.attachmentConfigs = [];
      allegati.forEach((att) => {
        let type = "PDF";
        let disabled = false;
        // check if any firmatario firmato by others has P7M
        const hasP7MByOthers = att.firmatariAllegatoList?.some(
          (f) =>
            f.firmato &&
            f.idAttore.idPersona.id !== this.utenteUtilities.getUtente().idPersona.id &&
            (f as any).tipologiaFirma === "CADES"
        );
        if (hasP7MByOthers) {
          // E' già stato firmato in P/M quindi dovrà essere firmato ancora così
          type = "P7M";
          disabled = true;
        } else {
          /* const userFirmatario = att.firmatariAllegatoList?.find(
            (f) => f.idAttore.idPersona.id === this.utenteUtilities.getUtente().idPersona.id
          );
          if (userFirmatario && (userFirmatario as any).tipologiaFirma) {
            type = (userFirmatario as any).tipologiaFirma;
          } else {
            type = "PDF";
          } */
          // TODO: vediamo il defautl dall'allegato, altro rm
        }
        this.attachmentConfigs.push({ attachment: att, signatureType: type, disabled });
      });
    });
  }

  /**

   */
  ngOnInit() {
    this.mostraProgress = true;
    this.loadDominiFirma();
  }
  private loadDominiFirma() {
    this.subscriptions.push(
      this.impostazioniFirmaService.getDominiAruba().subscribe((res) => {
        this.dominiAruba = res || [];
        this.loadFirmePersona();
      })
    );
  }
  public riceviOtpRemotaAruba(otpRemota: string) {
    this.otpAruba = otpRemota;
  }

  private loadFirmePersona() {
    this.mostraProgress = false;
    const filtersAndSorts: FiltersAndSorts = new FiltersAndSorts();
    filtersAndSorts.addFilter(
      new FilterDefinition("idPersona.id", FILTER_TYPES.not_string.equals, this.utenteUtilities.getUtente().idPersona.id)
    );
    filtersAndSorts.addSort(new SortDefinition("id", SORT_MODES.asc));
    this.firmePersonaService.getData("CustomFirmePersonaWithDescrizione", filtersAndSorts, null, null).subscribe((res) => {
      console.log("res", res.results);
      this.setCustomProperties(res.results);
      this.firme = res.results || [];
      // ciclo le firme e aggiungo all'occorrenza la chiave dominioTransiet e l'altra
      // this.firme.forEach((f) => {
      //   if (f.tipo === "REMOTA") {
      //     if (f.additionalData && f.additionalData.dominio) {
      //       f["dominioTransient"] = this.dominiAruba.find((d) => d.codice === f.additionalData.dominio);
      //     }
      //     if (f.additionalData && f.additionalData.autenticazione) {
      //       const provider = f.tramite.toLowerCase();
      //       f["dispositivoTransient"] = this[provider].mode.find((d) => d.value === f.additionalData.autenticazione);
      //     }
      //   }
      // });
      this.firmaPredefinita = this.firme.find((f: ExtendedFirmePersona) => f.predefinita);
      this.firmaSelezionata = this.firmaPredefinita;
    });
  }

  private setCustomProperties(firmePersona: FirmePersona[]): ExtendedFirmePersona[] {
    const extendedfirmapersona: ExtendedFirmePersona[] = firmePersona as ExtendedFirmePersona[];
    extendedfirmapersona.forEach((firma: ExtendedFirmePersona) => {
      Object.setPrototypeOf(firma, ExtendedFirmePersona.prototype);
    });
    return extendedfirmapersona;
  }

  public setTestMode() {
    if (this.applicationMode === ApplicationMode.TEST) {
      this.confirmationService.confirm({
        message: "Vuoi simulare la firma?",
        header: "Conferma",
        icon: "pi pi-info-circle",
        accept: () => {
          this.sendFirma(true);
        },
        reject: () => {
          this.sendFirma(false);
        },
      });
    } else {
      this.sendFirma(false);
    }
  }

  public sendFirma(simulateSignature: boolean) {
    const allegatiToSign = [];
    this.attachmentConfigs.forEach((config) => {
      const tipologia = config.signatureType === "PDF" ? TipologiaFirma.PADES : TipologiaFirma.CADES;
      allegatiToSign.push({ id: config.attachment.id, tipologiaFirma: tipologia });
    });
    console.log("azienda" + this.idAzienda);
    console.log("ATTORE" + this.idAttore);
    if (this.firmaSelezionata.tramite === "ARUBA") {
      this.popUpFirmaInternuataService
        .firmaRemotaAruba(allegatiToSign, this.idAzienda, this.firmaSelezionata.id, this.idAttore, this.otpAruba)
        .subscribe((res) => {
          console.log("response " + res);
          this.messageService.add({
            severity: "success",
            summary: "Attenzione",
            key: "firma",
            detail: "Firma eseguita con successo, aggiornare per vedere il risultato",
          });
          this.chiudiDialogFirma.emit();
          this.mostraProgress = false;
        });
    }

    if (this.firmaSelezionata.tramite === "JNJ") {
      this.popUpFirmaInternuataService
        .firmaCNS(allegatiToSign, this.idAzienda, this.firmaSelezionata.id, this.idAttore, simulateSignature)
        .subscribe((res) => {
          console.log("response prima chiamata" + res);

          this.popUpFirmaInternuataService
            .waitForCNSSignEndAndManageResult(res["resultChannel"], res["filesNumber"], simulateSignature)
            .subscribe((res) => {
              this.messageService.add({
                severity: "success",
                summary: "Attenzione",
                key: "firma",
                detail: "Firma eseguita con successo, aggiornare per vedere il risultato",
              });
              console.log(res);
              this.chiudiDialogFirma.emit();
              this.mostraProgress = false;
            });
          setTimeout(() => {
            this.popUpFirmaInternuataService.startCNS(res["startUrl"]);
            this.mostraProgress = false;
          }, 10000);
        });
    }
  }

  public changePredefinita() {
    if (this.firmaSelezionata) {
      if (this.firmaPredefinita.id === this.firmaSelezionata.id) {
        // Non devo fare alcun update
      } else {
        // Devo fare l'update batch
        const batchOperation: BatchOperation[] = [];
        // oldFirmaPredefinita.predefinita = false;
        batchOperation.push({
          id: this.firmaPredefinita.id,
          operation: BatchOperationTypes.UPDATE,
          entityPath: BaseUrls.get(BaseUrlType.Configurazione) + "/" + ENTITIES_STRUCTURE.configurazione.firmepersona.path,
          entityBody: {
            version: this.firmaPredefinita.version,
            predefinita: false,
          } as NextSdrEntity,
          additionalData: null,
          returnProjection: "CustomFirmePersonaWithDescrizione",
        });
        const nuovaFirmaPredefinita = this.firme.find((f) => f.id === this.firmaSelezionata.id);
        // nuovaFirmaPredefinita.predefinita = true;
        batchOperation.push({
          id: this.firmaSelezionata.id,
          operation: BatchOperationTypes.UPDATE,
          entityPath: BaseUrls.get(BaseUrlType.Configurazione) + "/" + ENTITIES_STRUCTURE.configurazione.firmepersona.path,
          entityBody: {
            version: nuovaFirmaPredefinita.version,
            predefinita: true,
          } as NextSdrEntity,
          additionalData: null,
          returnProjection: "CustomFirmePersonaWithDescrizione",
        });
        this.subscriptions.push(
          this.firmePersonaService.batchHttpCall(batchOperation).subscribe({
            next: (res: BatchOperation[]) => {
              // Sostituisco nell'array delle firme quelle che ho appena aggiornato.
              const indexNuovaFirmaPredefinita = this.firme.findIndex(
                (f: ExtendedFirmePersona) => f.id === this.firmaSelezionata.id
              );
              const indexOldFirmaPredefinita = this.firme.findIndex(
                (f: ExtendedFirmePersona) => f.id === this.firmaPredefinita.id
              );
              this.firme[indexNuovaFirmaPredefinita] = res.find(
                (f) => (f.entityBody as ExtendedFirmePersona).id === this.firmaSelezionata.id
              ).entityBody as ExtendedFirmePersona;
              this.firme[indexOldFirmaPredefinita] = res.find(
                (f) => (f.entityBody as ExtendedFirmePersona).id === this.firmaPredefinita.id
              ).entityBody as ExtendedFirmePersona;
              this.firmaSelezionata = this.firme[indexNuovaFirmaPredefinita];
              this.firmaPredefinita = this.firme[indexNuovaFirmaPredefinita];
              this.messageService.add({
                severity: "success",
                summary: "Attenzione",
                key: "firma",
                detail: "Firma predefinita aggiornata",
              });
            },
            error: async (error) => {
              this.messageService.add({
                severity: "warn",
                summary: "Attenzione",
                key: "firma",
                detail: "Errore nel aggiornare la firma predefinita",
              });
            },
          })
        );
      }
    }
  }
}
