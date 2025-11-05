import {
  Component,
  OnInit,
  ViewChild,
  Input,
  Output,
  EventEmitter,
  OnDestroy,
  inject,
  effect,
  signal,
  input,
} from "@angular/core";
import {
  FonteAggiuntaAppartenente,
  UtenteStruttura,
  Struttura,
  UtenteStrutturaService,
  ENTITIES_STRUCTURE,
  ProvenienzaFonteAggiunta,
  FonteAggiuntaAppartenenteService,
  RibaltoneDaLanciareService,
  RibaltoneDaLanciare,
  Utente,
  Azienda,
} from "@bds/internauta-model";
import {
  FiltersAndSorts,
  FILTER_TYPES,
  PagingConf,
  FilterDefinition,
  SortDefinition,
  SORT_MODES,
  AdditionalDataDefinition,
} from "@bds/next-sdr";
import { buildLazyEventFiltersAndSorts } from "@bds/primeng-plugin";
import { Table } from "primeng/table";
import { DatePipe } from "@angular/common";
import { LazyLoadEvent, MessageService } from "primeng/api";
import { Subscription } from "rxjs";
import { JwtLoginService, UtenteUtilities } from "@bds/jwt-login";
import { toSignal } from "@angular/core/rxjs-interop";
import { ButtonSeverity } from "primeng/button";
import { DataOrganigrammaMode } from "../organigramma.utils";

@Component({
  selector: "lib-users-table",
  templateUrl: "./users-table.component.html",
  styleUrls: ["./users-table.component.scss"],
  standalone: false,
})
export class UsersTableComponent implements OnInit, OnDestroy {
  // Services
  private loginService = inject(JwtLoginService);
  private fonteAggiuntaAppartenenteService = inject(FonteAggiuntaAppartenenteService);
  private utenteStrutturaService = inject(UtenteStrutturaService);
  private datepipe = inject(DatePipe);
  private ribaltoneDaLanciareService = inject(RibaltoneDaLanciareService);
  private messageService = inject(MessageService);

  // input
  public strutturaSelezionata = input.required<Struttura>();
  public dataRiferimento = input<Date>(new Date());
  public dataOrganigrammaMode = input.required<DataOrganigrammaMode>();
  public utentiSelezionabili = input<boolean>(false);
  public showGestioneFonteAggiunta = input<boolean>(false);

  @Input() set utenteSelezionato(value: UtenteStruttura) {
    this._utenteStrutturaSelezionatoDaCombo = value;
  }

  // output
  @Output() totalElementsEmit = new EventEmitter<number>();

  // signals
  private readonly utente = toSignal(this.loginService.loggedUser$);
  private utenteConnesso = signal<UtenteUtilities>(null);
  public attivaFonteAggiunta = signal<boolean>(false);
  public possoModificareFonteAggiunta = signal<boolean>(false);
  public severityRibaltoneButton = signal<ButtonSeverity>("secondary");
  public tipRibaltaVisible = signal<boolean>(false);

  // Children
  @ViewChild("dt") private dt: Table;

  // Altri attributi
  // Per la table
  public cols: any[];
  public utentiStruttura: UtenteStruttura[] = [];
  public totalRecords: number;
  public rows: number = 10;
  public loadingUsers: boolean = false;
  public selectedRow: UtenteStruttura;
  public selectedRows: UtenteStruttura[] = [];
  private initialFiltersAndSorts: FiltersAndSorts = new FiltersAndSorts();
  private lazyLoadFiltersAndSorts: FiltersAndSorts = new FiltersAndSorts();

  // Per l'aggiunta di un nuovo utente
  public newUtenteStruttura: UtenteStruttura;
  public visibleAggiuntaUnentePopup: boolean = false;
  public _utenteStrutturaSelezionatoDaCombo: UtenteStruttura = null;

  // Altro
  private subscriptions: { name: string; subscription: Subscription }[] = [];

  constructor() {
    effect(() => {
      const loggedUser = this.utente();
      if (loggedUser) {
        this.utenteConnesso.set(loggedUser);
        this.possoModificareFonteAggiunta.set(loggedUser.isCA() || loggedUser.isSD());
      }
    });
    effect(() => {
      const loggedUser = this.utenteConnesso();
      const struttura = this.strutturaSelezionata();
      const dataRiferimento = this.dataRiferimento();
      const dataOrganigrammaMode = this.dataOrganigrammaMode();
      const showGestioneFonteAggiunta = this.showGestioneFonteAggiunta();
      if (loggedUser && struttura && (dataRiferimento || dataOrganigrammaMode === DataOrganigrammaMode.NOW)) {
        // Decido se abilitare o meno la gestione della fonte aggiunta
        // La gestisco solo se sono in NOW, se sto navigando nel tempo non voglio modificare l'organigramma
        if (dataOrganigrammaMode === DataOrganigrammaMode.NOW) {
          if (struttura.idStrutturaReplicata) {
            // Sulle strutture nate da replica non vogliamo abilitare questa funzione
            this.attivaFonteAggiunta.set(false);
          } else if (struttura.ufficio) {
            // Sugli uffici non vogliamo attivare questa fuznione
            this.attivaFonteAggiunta.set(false);
          } else if (!showGestioneFonteAggiunta) {
            this.attivaFonteAggiunta.set(false);
          } else {
            const param = loggedUser.getUtente().aziendeAttive.find((a) => a.id === struttura.fk_idAzienda.id)
              .parametriAzienda?.usaNuovoRibaltoneVeloce;
            if (param) {
              this.attivaFonteAggiunta.set(JSON.parse(param));
            } else {
              this.attivaFonteAggiunta.set(false);
            }
          }
        }
        this.loadData();
      }
    });
  }

  ngOnInit() {
    this.cols = [
      { field: "idUtente.idPersona.cognome", header: "Cognome", filterMatchMode: FILTER_TYPES.string.containsIgnoreCase },
      { field: "idUtente.idPersona.nome", header: "Nome", filterMatchMode: FILTER_TYPES.string.containsIgnoreCase },
      {
        field: "idUtente.idPersona.codiceFiscale",
        header: "Codice Fiscale",
        filterMatchMode: FILTER_TYPES.string.containsIgnoreCase,
      },
      { field: "idAfferenzaStruttura.descrizione", header: "Afferenza", filterMatchMode: FILTER_TYPES.string.containsIgnoreCase },
    ];
  }

  public handleEvent(nome: string, event) {
    switch (nome) {
      case "onLazyLoad":
        this.loadLazy(event);
        break;
    }
  }

  private loadLazy(event: LazyLoadEvent) {
    this.loadData(event);
  }

  private loadData(event?: LazyLoadEvent) {
    this.loadingUsers = true;

    this.lazyLoadFiltersAndSorts = buildLazyEventFiltersAndSorts(event, this.cols, this.datepipe);

    if (this.strutturaSelezionata()) {
      this.initialFiltersAndSorts = this.buildInitialFiltersAndSorts(); // non so se è corretto metterlo qui o forse nel set strutturaSelezionata
      const pageConfNoLimit: PagingConf = {
        conf: {
          page: 0,
          size: 999999,
        },
        mode: "PAGE",
      };
      this.unsubscribeAll(this.subscriptions);
      this.subscriptions.push({
        name: "utenti",
        subscription: this.utenteStrutturaService
          .getData(
            ENTITIES_STRUCTURE.baborg.utentestruttura.customProjections.UtenteStrutturaWithIdAfferenzaStrutturaCustom,
            this.initialFiltersAndSorts,
            this.lazyLoadFiltersAndSorts,
            pageConfNoLimit
          )
          .subscribe((data) => {
            this.utentiStruttura = [];
            this.totalRecords = 0;
            if (data && data.results && data.page) {
              this.utentiStruttura = <UtenteStruttura[]>data.results;
              this.totalRecords = data.page.totalElements;
              if (this._utenteStrutturaSelezionatoDaCombo) {
                // console.log("_utenteStrutturaSelezionatoDaCombo", this._utenteStrutturaSelezionatoDaCombo);
                // come selectedRow non gli posso passare direttamente this._utenteStrutturaSelezionatoDaCombo, ma devo filtrare this.utentiStruttura basandomi
                this.selectedRows = this.utentiStruttura.filter(
                  (e) =>
                    this._utenteStrutturaSelezionatoDaCombo.idUtente.idPersona.codiceFiscale ===
                      e.idUtente.idPersona.codiceFiscale &&
                    this._utenteStrutturaSelezionatoDaCombo.idAfferenzaStruttura.codice === e.idAfferenzaStruttura.codice
                );
                this._utenteStrutturaSelezionatoDaCombo = null;
                setTimeout(() => {
                  const selRowsElm: any[] = this.dt.el.nativeElement.getElementsByClassName(
                    "row-class p-selectable-row p-highlight ng-star-inserted"
                  );
                  if (selRowsElm.length > 0) {
                    selRowsElm[0].scrollIntoView();
                  }
                }, 0);
              } else if (this.totalRecords > 0) {
                setTimeout(() => {
                  const selRowsElm: any[] = this.dt.el.nativeElement.getElementsByClassName("row-class ui-selectable-row");
                  if (selRowsElm.length > 0) {
                    selRowsElm[0].scrollIntoView();
                  }
                }, 0);
              }
            }
            this.totalElementsEmit.emit(this.totalRecords);
            this.loadingUsers = false;
            this.sorting(this.utentiStruttura);
          }),
      });
    } else {
      // se non ho nessuna struttura selezionata svuoto i dati della tabella,
      // se non lo facevo, al cambio azienda prendevo la selezione della struttura ma in tabella mi rimanevano i vecchi utenti
      debugger;
      this.utentiStruttura = [];
    }
  }

  private sorting(utenti: UtenteStruttura[]) {
    let temp: UtenteStruttura;
    console.log("Utenti pre sorting: ", utenti);
    for (let i = 0; i < utenti.length; i++) {
      for (let j = i + 1; j < utenti.length; j++) {
        if (!utenti[i].responsabile && utenti[j].responsabile) {
          temp = utenti[i];
          utenti[i] = utenti[j];
          utenti[j] = temp;
        }
      }
    }
    console.log("Utenti post sort: ", utenti);
  }

  private buildInitialFiltersAndSorts(): FiltersAndSorts {
    const initialFiltersAndSorts = new FiltersAndSorts();
    initialFiltersAndSorts.addFilter(
      new FilterDefinition("idStruttura.id", FILTER_TYPES.not_string.equals, this.strutturaSelezionata().id)
    );
    //initialFiltersAndSorts.addFilter(new FilterDefinition("attivo", FILTER_TYPES.not_string.equals, true));
    if (this.dataRiferimento() && this.dataOrganigrammaMode() === DataOrganigrammaMode.CHOOSE_DATE) {
      initialFiltersAndSorts.addAdditionalData(
        new AdditionalDataDefinition("dataRiferimento", this.dataRiferimento().getTime().toString())
      );
    }
    initialFiltersAndSorts.addSort(new SortDefinition("idUtente.idPersona.cognome", SORT_MODES.asc));
    initialFiltersAndSorts.addSort(new SortDefinition("idUtente.idPersona.nome", SORT_MODES.asc));
    // initialFiltersAndSorts.rows = NO_LIMIT;

    return initialFiltersAndSorts;
  }

  private unsubscribeAll(subscriptions: { name: string; subscription: Subscription }[]) {
    if (subscriptions && subscriptions.length > 0) {
      subscriptions.forEach((element) => {
        element.subscription.unsubscribe();
      });
      subscriptions = [];
    }
  }

  // DI SEGUITO LE FUNZIONI PER LA GESTIONE DELLA FONTE AGGIUNTA

  public apriPopupAggiungiUtente() {
    this.newUtenteStruttura = new UtenteStruttura();
    this.visibleAggiuntaUnentePopup = true;
  }

  public ribaltaLocale() {
    const ribaltamento: RibaltoneDaLanciare = new RibaltoneDaLanciare();
    ribaltamento.stato = "DA_LANCIARE";
    ribaltamento.ribaltaRubriche = false;
    ribaltamento.ribaltaInternauta = false;
    ribaltamento.ribaltaArgo = true;

    // C'è un problema col controller. mi da probelmi perhcé passo così l'azienda. Allora la passo in altro modo
    // che sono di fretta. Ma sarebbe da indagare e sistemare.
    // ribaltamento.idAzienda = { id: this.strutturaSelezionata().fk_idAzienda.id } as Azienda;

    const azienda = this.utenteConnesso()
      .getUtente()
      .aziendeAttive.find((a) => a.id === this.strutturaSelezionata().fk_idAzienda.id);
    ribaltamento.idAzienda = { id: this.strutturaSelezionata().fk_idAzienda.id, version: azienda.version } as Azienda;
    ribaltamento.codiceAzienda = azienda.codice;
    ribaltamento.idUtente = {
      id: this.utenteConnesso().getUtente().id,
      version: this.utenteConnesso().getUtente().version,
    } as Utente;

    this.ribaltoneDaLanciareService.avviaTrasformatore(ribaltamento).subscribe((ribaltoneDalanciare) => {
      console.log("ribaltoneDalanciare", ribaltoneDalanciare);
      this.messageService.add({
        severity: "success",
        summary: "Ok",
        detail: "Ribaltone in corso",
        key: "fonteaggiuntatoast",
      });
      this.severityRibaltoneButton.set("secondary");
    });
  }

  public rimuoviAppartenente(utenteStruttura: UtenteStruttura) {
    console.log("utenteStruttura da rimuovere", utenteStruttura);

    const appartenenteToUpdate = new FonteAggiuntaAppartenente();
    appartenenteToUpdate.id = utenteStruttura.idFonteAggiuntaAppartenente;
    appartenenteToUpdate.version = utenteStruttura["idFonteAggiuntaAppartenenteExpand"].version;
    appartenenteToUpdate.datafi = new Date();
    this.fonteAggiuntaAppartenenteService.patchHttpCall(appartenenteToUpdate, appartenenteToUpdate.id).subscribe({
      next: (fa) => {
        console.log("fa aggiornato", fa);
        this.severityRibaltoneButton.set("primary");
        this.tipRibaltaVisible.set(true);
        this.utentiStruttura = this.utentiStruttura.filter((u) => u.id !== utenteStruttura.id);
        this.totalRecords = this.totalRecords - 1;
        this.messageService.add({
          severity: "success",
          summary: "Ok",
          detail: `${utenteStruttura.idUtente.idPersona.cognome} ${utenteStruttura.idUtente.idPersona.nome} rimosso dalla struttura`,
          key: "fonteaggiuntatoast",
        });
      },
      error: (err) => {
        console.error("Errore durante l'aggiornamento della fonteAggiuntaAppartenente", err);
      },
    });
  }

  salvaNuovoAppartenente() {
    console.log("nuovoAppartenente", this.newUtenteStruttura);

    const newAppartenenteFonteAggiunta = new FonteAggiuntaAppartenente();
    newAppartenenteFonteAggiunta.codiceFiscale = this.newUtenteStruttura.idUtente.idPersona.codiceFiscale;
    //newAppartenenteFonteAggiunta.codiceMatricola = this.newUtenteStruttura.idUtente.matricola;
    newAppartenenteFonteAggiunta.cognome = this.newUtenteStruttura.idUtente.idPersona.cognome;
    newAppartenenteFonteAggiunta.nome = this.newUtenteStruttura.idUtente.idPersona.nome;
    newAppartenenteFonteAggiunta.username = this.newUtenteStruttura.idUtente.username;
    //newAppartenenteFonteAggiunta.codiceEnte = this.strutturaSelezionata().fk_idAzienda.id;
    newAppartenenteFonteAggiunta.idAzienda = this.strutturaSelezionata().fk_idAzienda.id;
    newAppartenenteFonteAggiunta.datain = new Date();
    newAppartenenteFonteAggiunta.tipoAppartenenza = "F";
    newAppartenenteFonteAggiunta.provenienza = ProvenienzaFonteAggiunta.ORGANIGRAMMA;
    newAppartenenteFonteAggiunta.responsabile = this.newUtenteStruttura.responsabile || false;
    newAppartenenteFonteAggiunta.idCasella = this.strutturaSelezionata().idCasella;

    this.fonteAggiuntaAppartenenteService.postHttpCall(newAppartenenteFonteAggiunta).subscribe({
      next: (fa) => {
        console.log("fa salvato", fa);
        this.loadData();
        this.visibleAggiuntaUnentePopup = false;
        this.severityRibaltoneButton.set("primary");
        this.tipRibaltaVisible.set(true);
        this.messageService.add({
          severity: "success",
          summary: "Ok",
          detail: `${newAppartenenteFonteAggiunta.cognome} ${newAppartenenteFonteAggiunta.nome} aggiunto alla struttura`,
          key: "fonteaggiuntatoast",
        });
      },
      error: (err) => {
        console.error("Errore durante il salvataggio della nuova fonteAggiuntaAppartenente", err);
      },
    });
  }

  /**
   * L'utente ha selezionato l'utente, me lo salvo in una prorpietà
   * @param utenteStrutturaSelezionato
   * @returns
   */
  public utenteStrutturaSelezionatoDaComboReceived(utenteStrutturaSelezionato: UtenteStruttura) {
    const responsabile = this.newUtenteStruttura.responsabile;

    if (!utenteStrutturaSelezionato) {
      this.newUtenteStruttura = new UtenteStruttura();
      this.newUtenteStruttura.responsabile = responsabile;
      return;
    }

    this.newUtenteStruttura = utenteStrutturaSelezionato;
    this.newUtenteStruttura.id = null;
    //this.newUtenteStruttura.idAfferenzaStruttura.descrizione = null;
    this.newUtenteStruttura.idDettaglioContatto = null;
    this.newUtenteStruttura.version = null;
    this.newUtenteStruttura.responsabile = responsabile;
  }

  ngOnDestroy() {
    this.unsubscribeAll(this.subscriptions);
  }
}
