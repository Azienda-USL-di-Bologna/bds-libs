import { Component, OnInit, Output, EventEmitter } from "@angular/core";
import { LOCAL_IT } from "@bds/common-tools";
import { MessageService } from "primeng/api";
import { Azienda, ParametroAziende, UtenteService, ToolsService, ConfigurazioneService, ClientInfo } from "@bds/internauta-model";
import { JwtLoginService, UtenteUtilities } from "@bds/jwt-login";
import { FiltersAndSorts, FilterDefinition, FILTER_TYPES } from "@bds/next-sdr";
import { UntypedFormControl, Validators } from "@angular/forms";

@Component({
    selector: "prp-smart-working",
    templateUrl: "./smart-working.component.html",
    styleUrls: ["./smart-working.component.scss"],
    standalone: false
})
export class SmartWorkingComponent implements OnInit {
  public model = {
    richiedente: "",
    codiceFiscale: "",
    // "username": "",
    mailRichiedente: "",
    /* "profiloProfessionale": "",
    "mansione": "", */
    responsabile: "",
    mailResponsabile: "",
    // "centroDiGestioneObj": null,
    mailUfficioPersonale: "",
    periodoDal: "",
    periodoAl: "",
    motivazione: "",
    hoPostazioneEsclusiva: false,
    postazioneIp: true,
    ip: "",
    idAzienda: null,
    azienda: "null",
    aziendaObj: null,
    sede: "",
    /* "pcPersonale": false,
    "pcAziendale": false, */
    pc: "personale",
    inventario: "",
    nomePc: "",
    /* "sistemaOperativo": null, */
    connettivitaDomestica: false,
    numeroTel: null,
    hoCellulareAziendale: false,
    numeroCellAziendale: null,
    contattabilita: "",
    vpn: false,
    firma: false,
    haLettoreSmartCard: false,
    attivitaSmartWorking: "",
    gru: false,
    gaac: false,
    babel: false,
    sirer: false,
    /* "nextcloud": false, */
    appUsate: "",
    cartelleCondivise: false,
    ictInvolved: true,
    nonTuttoAndra: true,
    policy: true,
    visionatoInformativa: true,
    sistemaOperativoOk: true,
    mailICT: "",
    idUtenteResponsabile: null,
    idUtenteRichiedente: null,
    dichiarazioniFinali: null,
    inviaRichiestaSmartWorkingAUfficioPersonale: false,
    mySanita: false,
  };

  public submitActive: boolean = true;

  public centriDiGestione = [];
  public responsabileScelto = null;
  public centroScelto = null;
  public responsabili = [];
  public sistemiOperativi = [
    { label: "Windows 7", value: "Windows 7" },
    { label: "Windows 8", value: "Windows 8" },
    { label: "Windows 10", value: "Windows 10" },
  ];
  public submitted = false;
  public localIt = LOCAL_IT;
  public ip = "ip in caricamento..";
  public aziende: Azienda[];
  public aziendeAttive: Azienda[];
  private utenteConnesso: UtenteUtilities;
  public autoLetturaIp: boolean = false;

  emailRegex = new RegExp(
    /^(([^&#!?'òùàèéì%+*§$£<>()\[\]\.,;:\s@\"]+(\.[^<>&#!?'òùàèéì%+*§$£()\[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()&#!?'%òùàèéì+*§$£[\]\.,;:'\s@\"]+\.)+[^<>&#!?%'òùàèéì+*§$£()[\]\.,;:'\s@\"]{2,})$/
  );

  @Output() smartWorkingOnClose = new EventEmitter<boolean>();
  isEmailCorrect: boolean = true;
  isEmailRespCorrect: boolean = true;

  constructor(
    private loginService: JwtLoginService,
    private messageService: MessageService,
    private utenteService: UtenteService,
    private toolsService: ToolsService,
    private configurazioneService: ConfigurazioneService
  ) {}

  ngOnInit() {
    this.submitActive = true;
    this.loadUtente();
    this.loadAziende(); // Non è un load asincrono, quindi ciò che viene dopo ha già questi dati
    this.loadResponsabileUtente();
    this.loadClientInfo();
    this.loadCentriDiGestione();
    this.loadMailICT();
    this.loadDichiarazioniFinali();
    this.loadImpostazioneAutoLetturaIp();
    this.loadModalitaInvioMail();
  }

  private loadUtente() {
    this.loginService.loggedUser$.subscribe((utente: UtenteUtilities) => {
      if (utente) {
        this.utenteConnesso = utente;
        this.model.richiedente = this.utenteConnesso.getUtente().idPersona.descrizione;
        this.model.idUtenteRichiedente = this.utenteConnesso.getUtente().id;
        console.log("utente", utente);
      }
    });
  }

  private loadAziende() {
    /* Potrei ricavarmi le aziende dal db ma.. */
    /* const projection = ENTITIES_STRUCTURE.baborg.azienda.standardProjections.AziendaWithPlainFields;
    this.aziendaService.getData(projection, null, null, null).subscribe(data => {
      if (data && data.results && data.results.length > 0) {
        this.aziende = data.results;
      }
    }); */
    /* Scelgo di ricavarmi le aziende dall'utente connesso, gli farò scegliere una tra le sue. */
    this.aziende = this.utenteConnesso.getUtente().aziende;
    this.aziendeAttive = this.utenteConnesso.getUtente().aziendeAttive;
    console.log(this.aziende);
    /* Mi mappo anche l'array degli id_azienda */
    // this.idAziende = this.aziende.map(a => a.id);
    this.model.idAzienda = this.utenteConnesso.getUtente().fk_idAzienda.id;
    this.model.aziendaObj = this.aziende.find((a) => a.id === this.utenteConnesso.getUtente().fk_idAzienda.id);
  }

  private loadResponsabileUtente() {
    const filtersAndSorts: FiltersAndSorts = new FiltersAndSorts();
    filtersAndSorts.addFilter(new FilterDefinition("id", FILTER_TYPES.not_string.equals, this.utenteConnesso.getUtente().id));
    this.utenteService.getData("UtenteWithStruttureAndResponsabiliCustom", filtersAndSorts, null, null).subscribe((data) => {
      if (
        data &&
        data.results &&
        data.results.length > 0 &&
        data.results[0].utenteStrutturaList &&
        data.results[0].utenteStrutturaList.length > 0
      ) {
        let utenteStruttura = data.results[0].utenteStrutturaList.find((us) => us.idAfferenzaStruttura.descrizione === "Diretta");
        if (!utenteStruttura) {
          utenteStruttura = data.results[0].utenteStrutturaList.find((us) => us.idAfferenzaStruttura.descrizione === "Unificata");
        }
        if (utenteStruttura && utenteStruttura.idStruttura.responsabili && utenteStruttura.idStruttura.responsabili.length > 0) {
          /* this.model.responsabile = utenteStruttura.idStruttura.responsabile.idPersona.descrizione;
          this.model.idUtenteResponsabile = utenteStruttura.idStruttura.responsabile.id; */
          this.responsabili = utenteStruttura.idStruttura.responsabili.map((r) => {
            return {
              label: r.idPersona.descrizione,
              value: r,
            };
          });
          this.responsabileScelto = this.responsabili[0].value;
          this.model.idUtenteResponsabile = utenteStruttura.idStruttura.responsabili[0].id;
        }
      }
    });
  }

  private loadClientInfo() {
    this.toolsService.getClientInfo().subscribe((clientInfo: ClientInfo) => {
      console.log("clientInfo", clientInfo);
      this.ip = clientInfo.ip;
      this.model.nomePc = clientInfo.ip !== clientInfo.hostName ? clientInfo.hostName : "";
    });
  }

  private loadCentriDiGestione() {
    this.centriDiGestione = [];
    this.model.mailUfficioPersonale = null;
    this.configurazioneService
      .getParametriAziende("centriDiGestioneSmartWorking", null, [this.model.idAzienda])
      .subscribe((parametriAziende: ParametroAziende[]) => {
        console.log("parametriAziende", parametriAziende);
        this.centriDiGestione = JSON.parse(parametriAziende[0].valore).map((c) => {
          return {
            label: c,
            value: c,
          };
        });
        if (this.centriDiGestione.length === 1) {
          this.model.mailUfficioPersonale = this.centriDiGestione[0].value;
        }
      });
  }

  private loadMailICT() {
    this.configurazioneService
      .getParametriAziende("mailICT", null, [this.model.idAzienda])
      .subscribe((parametriAziende: ParametroAziende[]) => {
        this.model.mailICT = JSON.parse(parametriAziende[0].valore);
      });
  }

  private loadDichiarazioniFinali() {
    this.configurazioneService
      .getParametriAziende("dichiarazioniFinaliSmartWorking", null, [this.model.idAzienda])
      .subscribe((parametriAziende: ParametroAziende[]) => {
        this.model.dichiarazioniFinali = JSON.parse(parametriAziende[0].valore);
      });
  }

  private loadImpostazioneAutoLetturaIp() {
    this.configurazioneService
      .getParametriAziende("autoLetturaIp", null, [this.model.idAzienda])
      .subscribe((parametriAziende: ParametroAziende[]) => {
        this.autoLetturaIp = JSON.parse(parametriAziende[0].valore);
        if (this.autoLetturaIp) {
          this.model.postazioneIp = true;
        } else {
          this.model.postazioneIp = false;
        }
      });
  }

  private loadModalitaInvioMail() {
    this.configurazioneService
      .getParametriAziende("inviaRichiestaSmartWorkingAUfficioPersonale", null, [this.model.idAzienda])
      .subscribe((parametriAziende: ParametroAziende[]) => {
        this.model.inviaRichiestaSmartWorkingAUfficioPersonale = JSON.parse(parametriAziende[0].valore);
      });
  }

  public onSubmit() {
    console.log("ecco il model", this.model);
    /* if (!(this.model.ictInvolved && this.model.nonTuttoAndra && this.model.policy && this.model.visionatoInformativa)) {
      console.log("enbtro");
      this.messageService.add({
        severity: "warn",
        summary: "Attenzione",
        detail: "Non hai accettato tutte le condizioni per la richiesta"
      });
      return;
    } */

    // Riempo a mano alcuni campi
    this.fillModelFields();

    // Chiamo il sendSmartWorkingMail
    this.toolsService.sendSmartWorkingMail(this.model).subscribe(
      (res) => {
        this.messageService.add({
          key: "sendSmartWorkingMailSuccess",
          severity: "success",
          summary: "Richiesta effettuata",
          detail: "Riceverai una mail di conferma con il riassunto della tua richiesta",
        });
        this.submitActive = false;
        this.smartWorkingOnClose.emit(true);
      },
      (err) => {
        this.messageService.add({
          key: "sendSmartWorkingMailSuccess",
          severity: "error",
          summary: "Attenzione",
          detail: "Qualcosa è andato storto. Contattare babelcare",
        });
      }
    );
  }

  private fillModelFields() {
    this.model.aziendaObj = this.aziendaScelta;
    this.model.azienda = this.model.aziendaObj.descrizione;
    this.model.idAzienda = this.model.aziendaObj.id;
    if (this.model.postazioneIp) {
      this.model.ip = this.ip;
    }
    this.model.codiceFiscale = this.utenteConnesso.getUtente().idPersona.codiceFiscale;

    this.model.responsabile = this.responsabileScelto.label;
    this.model.mailUfficioPersonale = this.centroScelto.label;
    if (this.responsabileScelto) {
      // this.model.responsabile = this.responsabileScelto.idPersona.descrizione;
      // this.model.idUtenteResponsabile = this.responsabileScelto.id;
      const filtersAndSorts: FiltersAndSorts = new FiltersAndSorts();
      filtersAndSorts.addFilter(new FilterDefinition("id", FILTER_TYPES.not_string.equals, this.utenteConnesso.getUtente().id));
      this.utenteService.getData("UtenteWithStruttureAndResponsabiliCustom", filtersAndSorts, null, null).subscribe((data) => {
        if (
          data &&
          data.results &&
          data.results.length > 0 &&
          data.results[0].utenteStrutturaList &&
          data.results[0].utenteStrutturaList.length > 0
        ) {
          let utenteStruttura = data.results[0].utenteStrutturaList.find(
            (us) => us.idAfferenzaStruttura.descrizione === "Diretta"
          );
          if (!utenteStruttura) {
            utenteStruttura = data.results[0].utenteStrutturaList.find(
              (us) => us.idAfferenzaStruttura.descrizione === "Unificata"
            );
          }
          if (
            utenteStruttura &&
            utenteStruttura.idStruttura.responsabili &&
            utenteStruttura.idStruttura.responsabili.length > 0
          ) {
            let resp = utenteStruttura.idStruttura.responsabili.find(
              (ut) => ut.idPersona.descrizione === this.responsabileScelto.label
            );
            this.model.idUtenteResponsabile = resp.id;
          }
        }
      });
    }
    // this.model.mailCentroDiGestione = this.model.centroDiGestioneObj.value;
    // this.model.username = this.utenteConnesso.getUtente().username;
  }

  public getIp() {
    return this.ip;
  }

  public aziendaSelectedChange() {
    if (this.aziendaScelta) {
      this.model.idAzienda = this.aziendaScelta.id;
      this.loadCentriDiGestione();
      this.loadMailICT();
      this.loadDichiarazioniFinali();
      this.loadImpostazioneAutoLetturaIp();
      this.loadModalitaInvioMail();
    }
  }

  public isNumberKey(evt) {
    const charCode = evt.which ? evt.which : event["keyCode"];
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }

  public test() {
    this.fillModelFields();
    console.log(this.model);
  }

  /**
   * Strumenti per il filtro degli autocomplete
   */
  public aziendaScelta: Azienda;
  public filteredResponsabili = [];
  public filteredAziende: Azienda[];
  public filteredCentriDiGestione = [];
  public filterResponsabili(event) {
    let filtered: any[] = [];
    for (let i = 0; i < this.responsabili.length; i++) {
      let resp = this.responsabili[i];
      if (resp.label.toLowerCase().indexOf(event.query.toLowerCase()) == 0) {
        filtered.push(resp);
      }
    }
    this.filteredResponsabili = filtered;
  }
  filterAziende(event) {
    let filtered: any[] = [];
    for (let i = 0; i < this.aziendeAttive.length; i++) {
      let resp = this.aziendeAttive[i];
      if (resp.descrizione.toLowerCase().indexOf(event.query.toLowerCase()) == 0) {
        filtered.push(resp);
      }
    }
    this.filteredAziende = filtered;

    console.log(this.filteredAziende.length);
  }
  selectAzienda(item: Azienda) {
    item = this.model.aziendaObj;
    this.aziendaSelectedChange();
  }
  filterCentriDiGestione(event) {
    let filtered: any[] = [];
    for (let i = 0; i < this.centriDiGestione.length; i++) {
      let mail = this.centriDiGestione[i];
      if (mail.label.toLowerCase().indexOf(event.query.toLowerCase()) == 0) {
        filtered.push(mail);
      }
    }
    this.filteredCentriDiGestione = filtered;
  }

  public inputValidator(event: any, tipo: string) {
    // const pattern = this.emailRegex;
    // //debugger;
    // if (!pattern.test(event.target.value)) {
    //   event.target.value = event.target.value.replace(/[^\w-_@\.]/g, "");
    // }

    const mailForm = new UntypedFormControl(event.target.value, Validators.pattern(this.emailRegex));
    if ((mailForm.invalid || mailForm.errors?.pattern) && tipo == "responsabile") {
      this.isEmailRespCorrect = false;
    } else {
      this.isEmailRespCorrect = true;
    }
    if ((mailForm.invalid || mailForm.errors?.pattern) && tipo == "mail") {
      this.isEmailCorrect = false;
    } else {
      this.isEmailCorrect = true;
    }
  }
}
