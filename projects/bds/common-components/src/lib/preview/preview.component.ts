import { Component, EventEmitter, Input, OnInit, Output, signal } from "@angular/core";
import { first, Subscription } from "rxjs";
import {
  Persona,
  Utente,
  ParametroAziende,
  ConfigurazioneService,
  DocDetail,
  VisibilitaDoc,
  CODICI_RUOLO,
  TipologiaDoc,
  DocDetailView,
  FirmatarioService,
  StatiFirmatario,
  TipoDettaglioAllegato,
} from "@bds/internauta-model";
import { UtenteUtilities, JwtLoginService } from "@bds/jwt-login";
import { PreviewService } from "./preview.service";
import { FILTER_TYPES, FilterDefinition, FiltersAndSorts } from "@bds/next-sdr";
import { PreviewConfig } from "./preview-config";
import { Attachment } from "../attachments-box/attachment";

@Component({
  selector: "lib-preview",
  templateUrl: "./preview.component.html",
  styleUrl: "./preview.component.scss",
  standalone: false,
})
export class PreviewComponent implements OnInit {
  public isResponsabileVersamento: boolean = false;
  private subscriptions: Subscription[] = [];
  public utenteUtilitiesLogin: UtenteUtilities;
  public idPersona: Persona;
  public accordionSelected: boolean[] = [true, false];
  public utente: Utente;
  public hasPienaVisibilita: boolean = false;
  public showAllegati: boolean = false;
  public infoDoc: any;
  public registrazioneVisualizzazione: string;
  public firmoneInternautaVisibile: boolean = false;
  public documentoInFirma: boolean = false;
  public documentoDaFirmare: boolean = false;
  public documentoAggiuntoFirmone: boolean = false;
  public documentoVisionato: boolean = false;
  public indexTabOpen: number = 0;
  private _datiAggiuntiviAttivita: any;

  public datiFlussoTooltip: string = null;
  public datiFlusso: any = null;
  public mittente: string = null; // "Nessun mittente";
  public destinatari: string = null; // "Nessun destinatario";
  public destinatariCC: string = null;

  public _configPreview: PreviewConfig;

  selectedAttachment = signal<{ attachment: Attachment; detailType: TipoDettaglioAllegato } | null>(null);

  onAttachmentSelected(data: { attachment: Attachment; detailType: TipoDettaglioAllegato } | null): void {
    this.selectedAttachment.set(data);
  }

  get configPreview(): PreviewConfig {
    return this._configPreview;
  }
  @Input("config") set configPreview(value: PreviewConfig) {
    this._configPreview = value;
    // if (!this.configPreview?.showDatiDocumento) {
    //   this.indexTabOpen = 1; // box allegati
    // }
  }

  @Output("closeRightPanel") closeRightPanel = new EventEmitter();
  _doc: DocDetailView;

  @Output("openDocInScripta") openDocInScripta = new EventEmitter();

  get doc(): DocDetailView {
    return this._doc;
  }
  @Input() set doc(doc: DocDetailView) {
    this._doc = doc;
    if (doc.annoRegistrazione) {
      const pad: string = "0000000";
      this.registrazioneVisualizzazione =
        doc.tipologia +
        pad.substring(0, pad.length - doc.annoRegistrazione.toString().length) +
        doc.numeroRegistrazione +
        "/" +
        doc.annoRegistrazione;
    }
    this.infoDoc = {
      propostaVisualizzazione: doc.numeroProposta + doc.annoProposta,
      registrazioneVisualizzazione: this.registrazioneVisualizzazione,
    };
    if (this.utenteUtilitiesLogin) {
      this.canVisualizeAllegati();
      this.accordionSelected[0] = this.accordionSelected[0] && this.showAllegati;
      this.canVisualizeBottoniFirmone();
    }
  }

  get datiAggiuntiviAttivita(): any {
    return this._datiAggiuntiviAttivita;
  }
  @Input() set datiAggiuntiviAttivita(datiAggiuntiviAttivita: any) {
    this._datiAggiuntiviAttivita = datiAggiuntiviAttivita;
    if (this._datiAggiuntiviAttivita.custom_app_4) {
      this.datiFlusso = this._datiAggiuntiviAttivita.custom_app_4;
      if (this.datiFlusso.length > 100) {
        this.datiFlussoTooltip = this.datiFlusso;
        this.datiFlusso = this.datiFlusso.substring(0, 100 - 3).concat("...");
      }
      this.datiFlusso = this.datiFlusso.replace("R:", "<b>R:</b>").replace("A:", "<b>A: </b>");
    }
    this.mittente = this._datiAggiuntiviAttivita.custom_app_1; // ? datiAggiuntiviAttivita.custom_app_1 : "Nessun mittente";
    let destinatariA, destinatariCC: string;
    if (this._datiAggiuntiviAttivita.custom_app_2 && this._datiAggiuntiviAttivita.custom_app_2.trim() !== "") {
      const res = this._datiAggiuntiviAttivita.custom_app_2.split("<br />");

      res.forEach((e) => {
        if (e.startsWith("A: ")) {
          destinatariA = e.replace("A: ", "<strong>A: </strong>");
        } else if (e.startsWith("CC: ")) {
          destinatariCC = e.replace("CC: ", "<strong>CC: </strong>");
        } else if (e.startsWith("Interni: ")) {
          destinatariA = e.replace("Interni: ", "<b>Interni: </b>");
        } else if (e.startsWith("Esterni: ")) {
          destinatariCC = e.replace("Esterni: ", "<b>Esterni: </b>");
        }
      });
    }
    this.destinatari = destinatariA ? destinatariA.replace(";", "; ") : "Nessun destinatario";
    this.destinatariCC = destinatariCC ? destinatariCC.replace(";", "; ") : "Nessun destinatario CC";
  }

  _sonoPersonaVedenteSuDocSelezionato: boolean;

  get sonoPersonaVedenteSuDocSelezionato(): boolean {
    return this._sonoPersonaVedenteSuDocSelezionato;
  }
  @Input() set sonoPersonaVedenteSuDocSelezionato(sonoPersonaVedenteSuDocSelezionato: boolean) {
    this._sonoPersonaVedenteSuDocSelezionato = sonoPersonaVedenteSuDocSelezionato;
  }

  public mostraBottoneReg: ParametroAziende[];
  public possonoTuttiVedereDeteDeli: boolean = false;
  //private _configAttachmentsBox: AttachmentsBoxConfig;

  constructor(
    private loginService: JwtLoginService,
    private configurazioneService: ConfigurazioneService,
    public previewService: PreviewService,
    public firmatarioService: FirmatarioService
  ) {}

  ngOnInit(): void {
    this.subscriptions.push(
      this.loginService.loggedUser$.pipe(first()).subscribe((utenteUtilities: UtenteUtilities) => {
        if (utenteUtilities) {
          this.utenteUtilitiesLogin = utenteUtilities;
          this.isResponsabileVersamento = this.utenteUtilitiesLogin.isRV() || this.utenteUtilitiesLogin.isSD();
          this.utente = this.utenteUtilitiesLogin.getUtente();
          this.idPersona = this.utente.idPersona;
          this.canVisualizeAllegati();
          this.canVisualizeBottoniFirmone();
          this.accordionSelected[0] = this.accordionSelected[0] && this.showAllegati;
        }
      })
    );
  }

  public closePanel() {
    this.closeRightPanel.emit({
      showPanel: false,
      rowSelected: null,
      sonoPersonaVedenteSuDocSelezionato: null,
    });
  }

  public isDocApribile(doc: DocDetailView): boolean {
    return (
      doc.tipologia != TipologiaDoc.DOCUMENT_PEC &&
      doc.tipologia != TipologiaDoc.DOCUMENT_REGISTRO &&
      doc.tipologia != TipologiaDoc.DOCUMENT_UTENTE
    );
  }

  public hasUserPienaVisibilita(doc: DocDetail): boolean {
    if (
      doc.permessiDocList.find((pv) => pv.idPersona.id === this.utenteUtilitiesLogin.getUtente().idPersona.id).bitVisibilita > 2
    ) {
      this.hasPienaVisibilita = true;
    }
    return this.hasPienaVisibilita;
  }

  /**
   * Serve a calcolare se l'utente è accessibile
   * per capire cosa mostrargli nell'html
   */
  public isAccessibile(): boolean {
    return this.utenteUtilitiesLogin.getUtente().idPersona.accessibilita;
  }

  public canVisualizeBottoniFirmone(): void {
    const filterAndSort = new FiltersAndSorts();
    filterAndSort.addFilter(new FilterDefinition("idDoc.id", FILTER_TYPES.not_string.equals, this.doc.id));
    filterAndSort.addFilter(new FilterDefinition("idPersona.id", FILTER_TYPES.not_string.equals, this.idPersona.id));
    this.subscriptions.push(
      this.configurazioneService
        .getParametriAziende("usaFirmoneInternauta", null, [this.doc.idAzienda.id])
        .subscribe((parametro: ParametroAziende[]) => {
          if (parametro && parametro[0]) {
            this.firmoneInternautaVisibile = JSON.parse(parametro[0].valore);
          }
          this.firmatarioService.getData("FirmatarioWithPlainFields", filterAndSort).subscribe((res) => {
            console.log(res);
            if (res.results && res.results[0]) {
              this.documentoDaFirmare = true;
              console.log(res.results[0].stato);
              if (res.results[0].stato === StatiFirmatario.IN_FIRMA) {
                this.documentoInFirma = true;
              } else if (res.results[0].stato === StatiFirmatario.AGGIUNTO_AL_FIRMONE) {
                this.documentoAggiuntoFirmone = true;
              }
              console.log(res.results[0].documentoVisto);
              if (res.results[0].documentoVisto) {
                this.documentoVisionato = true;
              }
            } else {
              this.documentoInFirma = false;
              this.documentoVisionato = false;
            }
          });
        })
    );
  }

  onClose(event: any) {
    console.log(event);
  }

  onOpen(event: any) {
    console.log("onOpen", event);
  }

  public apriDocumento() {
    const usaFlussiInternauta =
      this.utente.aziendeAttive.filter(
        (a) =>
          a.id === this.doc.idAzienda.id &&
          a.parametriAzienda.hasOwnProperty("abilitaFlussiInternauta") &&
          JSON.parse(a.parametriAzienda.abilitaFlussiInternauta)
      ).length === 1;
    console.log(this.isAccessibile());
    console.log(this.doc.pregresso);
    console.log(usaFlussiInternauta);

    if (this.isAccessibile() || this.doc.pregresso || usaFlussiInternauta) {
      this.openDocInScripta.emit();
    } else {
      this.previewService.openDoc(this.doc, this.utente, this.isAccessibile());
    }
  }

  public canVisualizeAllegati(): void {
    // controllo se si tratta di un documento con visibilità normale

    this.subscriptions.push(
      this.configurazioneService
        .getParametriAziende("mostraSempreTabRegistrazioniEDI", null, [this.doc.idAzienda.id])
        .pipe(first())
        .subscribe((parametroMostraReg: ParametroAziende[]) => {
          if (parametroMostraReg && parametroMostraReg[0]) {
            this.possonoTuttiVedereDeteDeli = JSON.parse(parametroMostraReg[0].valore);
          }
          if (this.doc.visibilita !== VisibilitaDoc.LIMITATA && this.doc.visibilita !== VisibilitaDoc.RISERVATO) {
            // controllo se siamo un attore del documento
            if (this.sonoPersonaVedenteSuDocSelezionato) {
              this.showAllegati = true;
              // nel caso in cui si tratti di un documento con visibilità limitata controllo se abbiamo il ruolo di osservatore o di Super Demiurgo o di responsabile versamenti (da rm 76521 )
            } else if (
              this.utenteUtilitiesLogin.hasRole(CODICI_RUOLO.SD) ||
              this.utenteUtilitiesLogin.hasRole(CODICI_RUOLO.OS) ||
              this.utenteUtilitiesLogin.hasRole(CODICI_RUOLO.MOS) ||
              this.utenteUtilitiesLogin.hasRole(CODICI_RUOLO.RV)
            ) {
              this.showAllegati = true;
            } else if (
              (this.doc.tipologia === TipologiaDoc.DELIBERA || this.doc.tipologia === TipologiaDoc.DETERMINA) &&
              this.possonoTuttiVedereDeteDeli
            ) {
              this.showAllegati = true;
            } else {
              this.showAllegati = false;
            }
          }
          // controllo se si tratta di un documento con visibilità limitata
          if (this.doc.visibilita === VisibilitaDoc.LIMITATA) {
            // controllo se siamo un attore del documento
            if (this.sonoPersonaVedenteSuDocSelezionato) {
              this.showAllegati = true;
              // nel caso in cui si tratti di un documento con visibilità limitata controllo se abbiamo il ruolo di osservatore o di Super Demiurgo o di responsabile versamenti
            } else if (
              this.utenteUtilitiesLogin.hasRole(CODICI_RUOLO.OS) ||
              this.utenteUtilitiesLogin.hasRole(CODICI_RUOLO.SD) ||
              this.utenteUtilitiesLogin.hasRole(CODICI_RUOLO.RV)
            ) {
              this.showAllegati = true;
            } else {
              this.showAllegati = false;
            }
          }
          // controllo se si tratta di un documento riservato
          if (this.doc.visibilita === VisibilitaDoc.RISERVATO) {
            // nel caso in cui si tratti di un documento riservato o sono un attore o ho il ruolo SD o di responsabile versamenti
            if (this.sonoPersonaVedenteSuDocSelezionato) {
              this.showAllegati = true;
            } else if (this.utenteUtilitiesLogin.hasRole(CODICI_RUOLO.SD) || this.utenteUtilitiesLogin.hasRole(CODICI_RUOLO.RV)) {
              this.showAllegati = true;
            } else {
              this.showAllegati = false;
            }
          }
        })
    );
  }
}
