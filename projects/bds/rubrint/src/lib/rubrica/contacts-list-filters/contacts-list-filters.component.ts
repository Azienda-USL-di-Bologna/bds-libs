import { Component, OnInit, OnDestroy, AfterViewInit, ViewChild, Input } from "@angular/core";
import { LazyLoadEvent, FilterMetadata, ConfirmationService, MessageService } from "primeng/api";
import {
  Contatto,
  DettaglioContatto,
  ContattoService,
  CategoriaContatto,
  Persona,
  TipoDettaglio,
  ENTITIES_STRUCTURE,
  DettaglioContattoService,
  TipoContatto,
  ContattiListFastService,
} from "@bds/internauta-model";
import { Subscription } from "rxjs";
import {
  FiltersAndSorts,
  PagingConf,
  FilterDefinition,
  FILTER_TYPES,
  SORT_MODES,
  SortDefinition,
  AdditionalDataDefinition,
} from "@bds/next-sdr";
import { buildLazyEventFiltersAndSorts } from "@bds/primeng-plugin";
import { DatePipe } from "@angular/common";
import { UtenteUtilities, JwtLoginService } from "@bds/jwt-login";
import { Router, ActivatedRoute, NavigationEnd } from "@angular/router";
import { ContactListService } from "./contacts-list.service";
import { CustomContactService, ProgressBarEvent, SelectedContact } from "../services/custom-contact.service";
import { SelectionModes, Apps, SelectionOperation, SelectedContactType, VisualizationRequest } from "../utils/app-constants";
import { filter, pairwise } from "rxjs/operators";
import { InputText } from "primeng/inputtext";
import { Table } from "primeng/table";
import { RubricaVisualizerService } from "../services/rubrica-visualizer.service";

@Component({
  selector: "contacts-list-filters",
  templateUrl: "./contacts-list-filters.component.html",
  styleUrls: ["./contacts-list-filters.component.scss"],
  standalone: false,
})
export class ContactsListFiltersComponent implements OnInit, OnDestroy, AfterViewInit {
  public filterItems: FilterBarObj[]; // filter items
  public categoriaContattoEnum = CategoriaContatto;
  public selectionModesEnum = SelectionModes;
  public personaLogged: Persona;
  public _filters: FilterDefinition[];
  public filterBarSelected: FilterBarObj;
  public utenteUtilities: UtenteUtilities;
  private subscriptions: Subscription[] = [];
  private selectedProjection: string = "CustomContattoListFast";
  private previousFilter: FilterDefinition[] = [];
  public loading = false;
  public totalRecords: number;
  public rowsNumber = 40;
  public selectionModeActive: SelectionModes = SelectionModes.OFF;
  public callerApp: Apps = Apps.NONE;
  public currentUrl: string = "";
  private previousUrl: string = "";
  private previousSearch: string = "";
  public mostraTable = true;
  private storedLazyLoadEvent: LazyLoadEvent;
  private resetContactsArrayLenght: boolean = true;
  private loadContactsListSubscription: Subscription;
  public visualizationRequests: VisualizationRequest[] = []; //tipo di interfaccia della rubrica che voglio visualizzare
  public visualizationRequestEnum = VisualizationRequest;
  @ViewChild("contactsListTable", {}) private contactsListTable: Table;
  @ViewChild("search") public searchContatti: InputText;

  public cols = [
    {
      field: "descrizione",
      header: "Descrizione",
      filterMatchMode: FILTER_TYPES.string.containsIgnoreCase,
    },
  ];

  private pageConf: PagingConf = {
    mode: "LIMIT_OFFSET_NO_COUNT",
    conf: {
      limit: 0,
      offset: 0,
    },
  };

  public sorting = {
    field: "descrizione",
    sortMode: SORT_MODES.asc,
  };
  enumFilterBar: typeof FilterBar = FilterBar;

  constructor(
    private contactService: ContattoService,
    private contattiListFastService: ContattiListFastService,
    private datepipe: DatePipe,
    private loginService: JwtLoginService,
    private router: Router,
    private route: ActivatedRoute,
    public contactListService: ContactListService,
    public confirmationService: ConfirmationService,
    public customContactService: CustomContactService,
    private messageService: MessageService,
    private dettaglioContattoService: DettaglioContattoService,
    public rubricaVisualizer: RubricaVisualizerService
  ) {
    //this.contactListService.contacts = Array.from({ length: this.rowsNumber });
    this.filterItems = [
      { label: "Tutti", icon: "language", filter: FilterBar.GLOBALE },
      { label: "Contatti", icon: "perm_identity", filter: FilterBar.ESTERNO },
      { label: "Gruppi", icon: "group", filter: FilterBar.GRUPPO },
      { label: "Utenti Babel", icon: "face", filter: FilterBar.PERSONA },
      { label: "Strutture", icon: "account_balance", filter: FilterBar.STRUTTURA },
      { label: "Riservati", icon: "visibility_off", filter: FilterBar.RISERVATO },
      { label: "Creati da me", icon: "loyalty", filter: FilterBar.CREATO_DA_ME },
      { label: "Da Verificare", icon: "event_available", filter: FilterBar.DA_VALIDARE },
    ];

    // populate filter bar
    this.filterBarSelected = this.filterItems[0]; // all'inizio è selezionato il filtro globale
    // selected contacts should be 0 on page init
    this.contactListService.selectedContacts = null;

    this.subscriptions.push(
      this.loginService.loggedUser$.subscribe((u: UtenteUtilities) => {
        if (u) {
          console.log("UtenteUtilities caricato: ", u);
          this.utenteUtilities = u;
          this.personaLogged = this.utenteUtilities.getUtente().idPersona;
        }
      })
    );
    this.subscriptions.push(
      this.customContactService.callerApp.subscribe((app: Apps) => {
        this.callerApp = app;
      })
    );
    this.subscriptions.push(
      this.customContactService.visualizationRequest.subscribe((visualizationRequests: VisualizationRequest[]) => {
        if (visualizationRequests) {
          this.visualizationRequests = visualizationRequests;
        }
        this.handleFiltersVisualization();
      })
    );
    this.subscriptions.push(
      this.customContactService.selectedContactEvent.subscribe((selectedContact: SelectedContact) => {
        if (selectedContact && selectedContact.contact) {
          this.searchAndselectContactById(selectedContact.contact);
        }
      })
    );
    this.subscriptions.push(
      this.customContactService.selectionModeActive.subscribe((selectionModeActive: SelectionModes) => {
        this.selectionModeActive = selectionModeActive;
        if (this.selectionModeActive === SelectionModes.MITTENTE) {
          if (this.customContactService._callerData.selectedContactsLists["MITTENTE"][0]) {
            this.searchAndselectContactById(this.customContactService._callerData.selectedContactsLists["MITTENTE"][0].contact);
          } else if (this.customContactService._callerData.mail) {
            if (this.customContactService._callerData.operation !== SelectionOperation.NEW_CONTACT) {
              setTimeout(() => {
                this.searchContactByMail(this.customContactService._callerData.mail);
              }, 0);
            }
          }
        } else if (
          this.callerApp === Apps.PEC &&
          this.selectionModeActive === SelectionModes.DESTINATARI &&
          this.customContactService.allSelectedContact.length > 0
        ) {
          // console.log("mails: ", this.customContactService.allSelectedContact.map(selectedContact => selectedContact.address.descrizione));
          this.searchContactByMails(
            this.customContactService.allSelectedContact.map((selectedContact) => selectedContact.address.descrizione)
          );
        }
      })
    );
    if (this.selectionModeActive == "OFF") {
      this.filterItems.push({ label: "Cestino", icon: "delete", filter: FilterBar.CESTINO });
    }
  }

  ngOnInit() {
    // console.log("%c URL is: ","backgroud:black",this.router.url);
    this.router.events
      .pipe(
        filter((evt: any) => evt instanceof NavigationEnd),
        pairwise()
      )
      .subscribe(
        (events: NavigationEnd[]) => {
          // console.log('previous url', events[0].url);
          // console.log('current url', events[1].url);
          this.currentUrl = events[1].url;
          this.previousUrl = events[0].url;
        },
        (err) => {
          this.messageService.add({
            severity: "warn",
            summary: "Attenzione",
            detail: "Non è stato possibile selezionare il contatto.",
          });
        }
      );
  }

  /**
   * Costruisco un filtro in base alla selezione sulla barra dei filtri
   */
  private buildContactsInitialFilterAndSort() {
    const filtersAndSorts: FiltersAndSorts = new FiltersAndSorts();

    // to do add initial filters to the body of the table
    switch (this.filterBarSelected.filter) {
      case FilterBar.ESTERNO: {
        filtersAndSorts.addFilter(new FilterDefinition("categoria", FILTER_TYPES.not_string.equals, CategoriaContatto.ESTERNO));
        break;
      }
      case FilterBar.GRUPPO: {
        filtersAndSorts.addFilter(new FilterDefinition("categoria", FILTER_TYPES.not_string.equals, CategoriaContatto.GRUPPO));
        //se voglio solo i gruppi per inserire i destinatari interni filtro i gruppi che hanno solo quelli
        if (this.visualizationRequests?.includes(VisualizationRequest.DESTINATARI_INTERNI)) {
          filtersAndSorts.addAdditionalData(
            new AdditionalDataDefinition("OperationRequested", "FilterGruppiWithDestinatariInterni")
          );
        }
        break;
      }
      case FilterBar.PERSONA: {
        filtersAndSorts.addFilter(new FilterDefinition("categoria", FILTER_TYPES.not_string.equals, CategoriaContatto.PERSONA));
        break;
      }
      case FilterBar.STRUTTURA: {
        filtersAndSorts.addFilter(new FilterDefinition("categoria", FILTER_TYPES.not_string.equals, CategoriaContatto.STRUTTURA));
        // filtersAndSorts.addFilter(new FilterDefinition("idStruttura.spettrale", FILTER_TYPES.not_string.equals, false));
        break;
      }
      case FilterBar.RISERVATO: {
        filtersAndSorts.addFilter(new FilterDefinition("riservato", FILTER_TYPES.not_string.equals, true));
        break;
      }
      case FilterBar.CREATO_DA_ME: {
        filtersAndSorts.addFilter(
          new FilterDefinition("idPersonaCreazione.id", FILTER_TYPES.not_string.equals, this.personaLogged.id)
        );
        break;
      }
      case FilterBar.DA_VALIDARE: {
        filtersAndSorts.addAdditionalData(
          new AdditionalDataDefinition("OperationRequested", "FilterContattiDaVerificareOProtocontatti")
        );
        break;
      }
      case FilterBar.CESTINO: {
        filtersAndSorts.addFilter(new FilterDefinition("eliminato", FILTER_TYPES.not_string.equals, true));
        filtersAndSorts.addFilter(new FilterDefinition("tipo", FILTER_TYPES.not_string.equals, TipoContatto.AZIENDA));
        filtersAndSorts.addFilter(new FilterDefinition("tipo", FILTER_TYPES.not_string.equals, TipoContatto.PERSONA_FISICA));
        filtersAndSorts.addFilter(new FilterDefinition("tipo", FILTER_TYPES.not_string.equals, TipoContatto.VARIO));
        break;
      }
    }

    // A meno di essere sul filtro DA_VALIDARE non voglio vedere i protocontatti
    if (this.filterBarSelected.filter !== FilterBar.DA_VALIDARE) {
      filtersAndSorts.addFilter(new FilterDefinition("protocontatto", FILTER_TYPES.not_string.equals, false));
    }

    return filtersAndSorts;
  }

  /**
   * Metodo che esegue la loadData. Può essere chiamato dal ts per una ricerca o per un filtro,
   * Oppure può essere chiamato direttamente dalla table per uno scroll dell'utente.
   * Costruisce il filtro e chiama la load data
   * @param event Se non è null vuol dire che è stato chiamato dalla table ed il motivo è che l'utente ha scrollato
   */
  public lazyLoad(event: LazyLoadEvent) {
    if (this.loading) {
      if (!this.storedLazyLoadEvent?.forceUpdate && event) {
        this.storedLazyLoadEvent = event;
      }
      return;
    }
    console.log(this._filters, "this._filters");
    if (this.filterBarSelected.filter === FilterBar.GLOBALE && (!this._filters || this._filters.length === 0)) {
      // L'utente è posizionato sul fitlro tutti e non ha inserito una stringa di ricerca. Allora non faccio partire nulla
      if (!this.storedLazyLoadEvent && event) {
        this.storedLazyLoadEvent = event;
      }
      return;
    }
    const eventFilters: { [s: string]: FilterMetadata } = this.buildTableEventFilters(this._filters);
    if (!event) {
      console.log("Attenzione, qui non dovrei mai entrare");
      this.resetContactsArrayLenght = true;
      event = this.storedLazyLoadEvent;
      event.rows = this.rowsNumber;
      event.first = 0;
    }
    if (eventFilters && Object.entries(eventFilters).length > 0) {
      event["filters"] = eventFilters;
    }

    console.log(`---------------------------------------------------------------`);
    console.log(`Chiedo ${event.rows} righe con offset di ${event.first}`);

    if (event.first % this.rowsNumber !== 0) {
      console.log(`Offset non corretto, non cairco i dati`);
      return;
    }

    if (event.first === 0 && event.rows === this.rowsNumber) {
      this.resetContactsArrayLenght = true;
    }
    if (event.rows === 0) {
      console.log(`Limit non corretto, non carico i dati`);
      return;
    }

    this.storedLazyLoadEvent = event;
    this.loadData();
  }

  /**
   * Esegue la chiamata al backend con il pageconf e filtro passati
   * @param pageConfig
   * @param lazyFilterAndSort
   */
  private loadData(exe?: () => void) {
    this.loading = true;
    this.pageConf.conf = {
      limit: this.storedLazyLoadEvent.rows,
      offset: this.storedLazyLoadEvent.first,
    };
    if (this.loadContactsListSubscription) {
      this.loadContactsListSubscription.unsubscribe();
      this.loadContactsListSubscription = null;
    }

    if (this.resetContactsArrayLenght) {
      this.resetContactsArrayLenght = false;
      if (this.contactListService.contacts.length !== this.rowsNumber) {
        this.contactListService.contacts = Array.from({ length: this.rowsNumber });
      }
    }

    const filtersAndSorts: FiltersAndSorts = buildLazyEventFiltersAndSorts(this.storedLazyLoadEvent, this.cols, this.datepipe);

    if (this.filterBarSelected.filter !== FilterBar.CESTINO) {
      filtersAndSorts.addFilter(new FilterDefinition("eliminato", FILTER_TYPES.not_string.equals, false));
    }
    filtersAndSorts.addSort(new SortDefinition(this.sorting.field, this.sorting.sortMode));

    this.customContactService.manageProgressBar({ enable: true, caller: "LOAD_DATA_LIST" } as ProgressBarEvent);
    this.loadContactsListSubscription = this.contattiListFastService
      .getData(this.selectedProjection, this.buildContactsInitialFilterAndSort(), filtersAndSorts, this.pageConf)
      .subscribe(
        (data) => {
          if (data && data.results) {
            this.totalRecords = data.page.totalElements;

            const elementiCaricati = data.results;
            // .filter((item) => {
            //   return !(item.categoria === CategoriaContatto.STRUTTURA && item.idStruttura.spettrale);
            // });
            elementiCaricati.forEach((c) => {
              c["principale"] = this.buildDettaglioPrincipale(c);
            });

            const existAnotherElementNext: boolean = data.page.totalPages > 1;
            if (this.storedLazyLoadEvent.first + this.rowsNumber === this.contactListService.contacts.length) {
              console.log(`Sto riempendo l'intero array, forse dovrò espanderlo`);
              // Se la lunghezza dei dati caricati è uguale a quanto richiesto, allora ho caricato tutti i dati richiesti
              if (elementiCaricati.length === this.storedLazyLoadEvent.rows) {
                if (existAnotherElementNext) {
                  // Devo espandere l'array di altri this.rowsNumber posti perchè non ho ancora caricato tutti i dati
                  console.log(
                    `In questo momento l'array è lungo ${this.contactListService.contacts.length}, gli do altri ${this.rowsNumber} posti`
                  );
                  Array.prototype.splice.apply(this.contactListService.contacts, [
                    this.storedLazyLoadEvent.first,
                    this.storedLazyLoadEvent.rows,
                    ...[...elementiCaricati, ...Array.from({ length: this.rowsNumber })],
                  ]);
                } else {
                  console.log(
                    `In questo momento l'array è lungo ${this.contactListService.contacts.length}, ha raggiunto la fine`
                  );
                  Array.prototype.splice.apply(this.contactListService.contacts, [
                    this.storedLazyLoadEvent.first,
                    this.storedLazyLoadEvent.rows,
                    ...elementiCaricati,
                  ]);
                }
              } else {
                // Ho trovato meno righe di quante cercate, ho raggiuto il fondo della lista
                console.log(
                  `In questo momento l'array è lungo ${
                    this.contactListService.contacts.length
                  }, ma sono arrivato in fondo devo togliergli ${this.rowsNumber - elementiCaricati.length} posti`
                );
                Array.prototype.splice.apply(this.contactListService.contacts, [
                  this.storedLazyLoadEvent.first,
                  this.rowsNumber,
                  ...elementiCaricati,
                ]);
                console.log(`Adesso l'array è lungo ${this.contactListService.contacts.length}`);
              }
            } else {
              console.log(`Caricamento semplice, l'array è già lungo ${this.contactListService.contacts.length}`);
              Array.prototype.splice.apply(this.contactListService.contacts, [
                this.storedLazyLoadEvent.first,
                this.storedLazyLoadEvent.rows,
                ...elementiCaricati,
              ]);
            }
          }
          if (this.contactsListTable) {
            this.contactsListTable.scroller.setSize();
            this.contactsListTable.scroller.setSpacerSize();
          }
          if (this.storedLazyLoadEvent.forceUpdate) {
            this.storedLazyLoadEvent.forceUpdate();
          }
          this.loading = false;
          this.customContactService.manageProgressBar({ enable: false, caller: "LOAD_DATA_LIST" } as ProgressBarEvent);
          this.contactListService.broadcastChangeFilterOnFilterBarAndLoadData(false);

          if (exe) {
            exe();
          }

          /* 
          
          this.loading = false;
          this.mostraTable = true;
          if (data && data.results) {
            this.totalRecords = data.page.totalElements;
            // console.log("total records: ", this.totalRecords);
            // this.contactListService.contacts = data.results;

            Array.prototype.splice.apply(this.contactListService.contacts, [event.first, event.rows, ...data.results]);
            this.contactListService.contacts = [...this.contactListService.contacts]; //trigger change detection
            //tolgo le strutture spettrali
            this.contactListService.contacts = this.contactListService.contacts.filter((item) => {
              return !(item.categoria === CategoriaContatto.STRUTTURA && item.idStruttura.spettrale);
            });
            //console.log("contacts: ", this.contactListService.contacts);
            // Ad ogni contatto aggiungo il suo indirizzo principale.
            this.contactListService.contacts.forEach((c) => {
              c["principale"] = this.buildDettaglioPrincipale(c);
            });
          }
          if (exe) {
            exe();
          } */
        },
        (err) => {
          this.loading = false;
          this.customContactService.manageProgressBar({ enable: false, caller: "LOAD_DATA_LIST" } as ProgressBarEvent);
          this.contactListService.broadcastChangeFilterOnFilterBarAndLoadData(false);
        }
      );
  }

  private buildDettaglioPrincipale(c) {
    if (c.categoria === CategoriaContatto.GRUPPO) {
      return { descrizione: "Vario" };
    }
    const dettaglioContatto: DettaglioContatto = {
      id: c.idDettaglio,
      principale: c.principaleDettaglio,
      descrizione: c.dettaglioDescrizione,
      version: c.versionDettaglio,
      idContatto: {
        id: c.id,
        tipo: c.tipo,
      } as Contatto,
      tipo: c.tipoDettaglio,
      eliminato: c.eliminatoDettaglio,
      tscol: c.tscolDettaglio,
    } as DettaglioContatto;
    return dettaglioContatto;
  }

  private setMainAddressOnContact(c: Contatto): void {
    if (c.dettaglioContattoList) {
      c["principale"] = c.dettaglioContattoList.find((e) => e.principale);

      if (c["principale"]) return;

      if (c.categoria === CategoriaContatto.GRUPPO) {
        /* Se è gruppo allora il principale non c'è, scrivo Vario */
        c["principale"] = { descrizione: "Vario" };
      } else if (c.dettaglioContattoList && c.dettaglioContattoList.length > 0 && c.categoria === CategoriaContatto.ESTERNO) {
        /* Se il principale ancora non c'è e il contatto è esterno, calcolo io il principale 
						dando priorità alle mail, poi indirizzi fisici e infine telefoni	*/

        c["principale"] = c.dettaglioContattoList.find((d) => d.tipo === TipoDettaglio.EMAIL);
        if (!c["principale"]) c["principale"] = c.dettaglioContattoList.find((d) => d.tipo === TipoDettaglio.INDIRIZZO_FISICO);
        if (!c["principale"]) c["principale"] = c.dettaglioContattoList.find((d) => d.tipo === TipoDettaglio.TELEFONO);
      }
    }
  }

  /**
   * Traduce un array di filter definition in un filtermetadata
   * @param filtersDefinition
   */
  public buildTableEventFilters(filtersDefinition: FilterDefinition[]): { [s: string]: FilterMetadata } {
    if (filtersDefinition && filtersDefinition.length > 0) {
      const eventFilters: { [s: string]: FilterMetadata } = {};
      filtersDefinition.forEach((filter: FilterDefinition) => {
        const filterMetadata: FilterMetadata = {
          value: filter.value,
          matchMode: filter.filterMatchMode,
        };
        eventFilters[filter.field] = filterMetadata;
      });
      return eventFilters;
    } else {
      return null;
    }
  }

  /**
   * Principalmente si occupa di capire se per via dello scroll dell'utente è necessario effettuare un nuovo caricamento.
   * @param event
   */
  private needLoading(event: LazyLoadEvent): boolean {
    let needLoading = this.pageConf.conf.limit !== event.rows || this.pageConf.conf.offset !== event.first;
    if (!needLoading) {
      if ((this._filters && !this.previousFilter) || (!this._filters && this.previousFilter)) {
        needLoading = true;
      } else if (this._filters && this.previousFilter) {
        for (const filter of this._filters) {
          if (
            this.previousFilter.findIndex(
              (e) => e.field === filter.field && e.filterMatchMode === filter.filterMatchMode && e.value === filter.value
            ) === -1
          ) {
            needLoading = true;
            break;
          }
        }
      }
    }
    return needLoading;
  }

  /**
   * Gestisce vari eventi provenienti dal DOM.
   * onRowSelect: Fa eseguire il navigate verso il contatto selezionato
   * @param name
   * @param event
   */
  public handleEvent(name: string, event: any) {
    switch (name) {
      case "onRowSelect":
      case "onRowUnselect":
      case "selectionChange":
        this.manageSelectionChanges(event);
        break;
      case "onContextMenuSelect":
        break;
    }
  }

  /**
   * Gestisco i cambiamenti sulla selezione dei contatti
   * @param event
   */
  private manageSelectionChanges(event?: any) {
    // console.log('%c selectedContacts, from contacts-list-filters: ','background-color: blue;', this.contactListService.selectedContacts);
    // console.log("selectionModeActive: ", this.selectionModeActive, " this.contactListService.selectedContacts: ", this.contactListService.selectedContacts);
    if (event) {
      event.originalEvent.stopPropagation();
    }
    if (this.contactListService.selectedContacts.length === 1) {
      this.router.navigate(
        [
          "detail",
          {
            id: this.contactListService.selectedContacts[0].id,
            categoria: this.contactListService.selectedContacts[0].categoria,
          },
        ],
        {
          relativeTo: this.route,
          queryParams: {
            mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal",
            from: this.callerApp,
            visualizationRequests: this.visualizationRequests,
          },
        }
      );
    } else if (this.contactListService.selectedContacts.length === 0) {
      this.router.navigate(["./"], {
        relativeTo: this.route,
        queryParams: {
          mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal",
          from: this.callerApp,
          visualizationRequests: this.visualizationRequests,
        },
      });
    }
    this.customContactService.manageContactsSelection(this.contactListService.selectedContacts);
  }

  /**
   * Metodo usato dalla table.
   * @param index
   * @param item
   */
  trackByFn(index: any, item: any) {
    /* if (item) {
      return item.id;
    } */
    return index;
  }

  private resetPaginationAndLoadData(exe?: () => void): void {
    this.resetContactsArrayLenght = true;
    if (!!!this.storedLazyLoadEvent) {
      this.storedLazyLoadEvent = {};
    }
    this.storedLazyLoadEvent.first = 0;
    this.storedLazyLoadEvent.last = 0;
    this.storedLazyLoadEvent.rows = this.rowsNumber;
    this.loadData(exe);
  }

  /**
   * L'utente ha effettuato una ricerca.
   * Setto la variabile globale _filters col filtro scritto dall'utente e faccio partire la load.
   * @param searchKey
   */
  public onEnter(searchKey: any, selectedFilter?: FilterBarObj): void {
    searchKey = (searchKey || "").replace(new RegExp("\\s+", "g"), " ").trim();
    if (this.previousSearch === searchKey) {
      return;
    } else {
      if (searchKey.length >= 3) {
        this.previousSearch = searchKey;
        this._filters = [new FilterDefinition("tscol", FILTER_TYPES.not_string.equals, searchKey)];
        const eventFilters: { [s: string]: FilterMetadata } = this.buildTableEventFilters(this._filters);
        this.storedLazyLoadEvent["filters"] = eventFilters;
        this.sorting = {
          field: "ranking",
          sortMode: SORT_MODES.desc,
        };
        this.contactListService.contacts = [];
        this.resetPaginationAndLoadData();

        this.router.navigate(["./"], {
          relativeTo: this.route,
          queryParams: {
            mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal",
            from: this.callerApp,
            visualizationRequests: this.visualizationRequests,
          },
        });
      } else if (searchKey.length === 0) {
        this.previousSearch = searchKey;
        this._filters = [];
        this.contactListService.contacts = [];
        this.sorting = {
          field: "descrizione",
          sortMode: SORT_MODES.asc,
        };
        if (selectedFilter.filter !== FilterBar.GLOBALE) {
          this.resetPaginationAndLoadData();
        } else {
          this.contactListService.broadcastChangeFilterOnFilterBarAndLoadData(false);
        }
      }
    }
  }

  stopPropagation(event) {
    event.preventDefault();
    event.stopPropagation();
  }

  /**
   * L'utente ha selezionato un filtro dalla barra dei filtri.
   * Me lo segno e ricarico la lista contatti.
   * @param selectedFilter
   */
  public onFilterBarSelected(selectedFilter: FilterBarObj, searchKey: any) {
    if (!this.contactListService.checkTheUrlIfIncludesRoute(this.currentUrl, "editing") && !this.loading) {
      this._filters = [];
      this.filterBarSelected = selectedFilter;
      this.contactListService.broadcastChangeFilterOnFilterBarAndLoadData(true);
      this.previousSearch = undefined;
      this.onEnter(searchKey, selectedFilter);
    }
  }

  /**
   * Si occupa di effettuare il sorting alfabetico
   */
  public onSortClicked() {
    this.sorting.sortMode = this.sorting.sortMode === SORT_MODES.desc ? SORT_MODES.asc : SORT_MODES.desc;
    this.resetPaginationAndLoadData();
  }

  /**
   * Evento che scatta quando l'utente cancella una contatto tramite cestino nella lista
   * @param contattoDaEliminare
   */
  public onDeleteContact(contattoDaEliminare: Contatto) {
    const message: string = contattoDaEliminare
      ? "Sei sicuro di voler eliminare il contatto?"
      : "Sei sicuro di voler eliminare i contatti selezionati?";
    this.confirmationService.confirm({
      message: message,
      header: "Conferma",
      icon: "pi pi-exclamation-triangle",
      key: "confirmation",
      accept: () => {
        this.contactListService.deleteContacts();
      },
      reject: () => {},
    });
  }

  /**
   * Questa funziona permette la selezione di un contatto a partire dal suo id.
   * Se non è presente tra i contatti attualmente visibili verrà caricato.
   * @param contattoDaSelezionare
   */
  private searchAndselectContactById(contattoDaSelezionare: Contatto): void {
    if (!this.selectContactById(contattoDaSelezionare)) {
      this.searchContactById(contattoDaSelezionare);
    }
  }

  /**
   * Viene cercato contatto passato tramite mail e viene selezionato.
   * @param mail
   */
  private searchContactByMail(mail: string): void {
    this.filterBarSelected = this.filterItems[0];
    this._filters = [new FilterDefinition("emailList.email", FILTER_TYPES.string.equalsIgnoreCase, mail)];

    const eventFilters: { [s: string]: FilterMetadata } = this.buildTableEventFilters(this._filters);
    if (!this.storedLazyLoadEvent) {
      this.storedLazyLoadEvent = {};
    }
    this.storedLazyLoadEvent["filters"] = eventFilters;
    this.contactListService.contacts = [];

    this.resetPaginationAndLoadData(() => {
      if (this.contactListService.contacts.length > 0) {
        this.contactListService.selectedContacts = [this.contactListService.contacts[0]];
        if (this.contactListService.selectedContacts.length === 1) {
          this.router.navigate(
            [
              "detail",
              {
                id: this.contactListService.selectedContacts[0].id,
                categoria: this.contactListService.selectedContacts[0].categoria,
              },
            ],
            {
              relativeTo: this.route,
              queryParams: {
                mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal",
                from: this.callerApp,
                visualizationRequests: this.visualizationRequests,
              },
            }
          );
          // Devo anche preselezionare la mail del contatto
          this.customContactService.manageSelectedContact(
            {
              contact: this.contactListService.contacts[0],
              address: this.contactListService.contacts[0].dettaglioContattoList.find(
                (e) => e.descrizione.toLowerCase() === mail.toLowerCase()
              ),
              estemporaneo: false,
            } as SelectedContact,
            SelectedContactType.MITTENTE,
            "INSERT",
            undefined
          );
        }
      } else {
        // Qui in teoria non si entra più
        this.messageService.add({
          severity: "warn",
          life: 5000,
          summary: "Attenzione",
          detail: "La mail non è stata trovata. Provare a creare un Nuovo contatto.",
        });
        this._filters = [];
        this.resetPaginationAndLoadData();
        // COmmento questo pezzo perché per il moemnto non vogliono più che venga crerato l'estemporaneo da protocollazione pec sulla pec internauta (viene creato direttamente su pico)
        //  if (!!this.customContactService._callerData.mail && this.customContactService._callerData.app==="procton" && this.customContactService._callerData.mode === SelectionModes.MITTENTE) {
        // 	this.customContactService._callerData.selectedContactsLists = {
        // 		A: [],
        // 		CC: [],
        // 		MITTENTE: [],
        // 	};
        // 	const newEstemporaneoContact: SelectedContact = this.customContactService.createSelectedContactFromEmail(mail);

        // 	this.customContactService._callerData.selectedContactsLists.MITTENTE.push(newEstemporaneoContact);
        // 	this.customContactService.allSelectedContact.push(newEstemporaneoContact);
        // }
      }
    });
  }

  private searchContactByMails(mails: string[]): void {
    this.filterBarSelected = this.filterItems[0];
    if (!!mails && mails.length > 0) {
      this.loadDataFromDettaglioContatto(mails, () => {
        if (this.contactListService.contacts.length > 0) {
          this.contactListService.selectedContacts = [this.contactListService.contacts[0]];
          if (this.contactListService.selectedContacts.length === 1) {
            this.router.navigate(
              [
                "detail",
                {
                  id: this.contactListService.selectedContacts[0].id,
                  categoria: this.contactListService.selectedContacts[0].categoria,
                },
              ],
              {
                relativeTo: this.route,
                queryParams: {
                  mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal",
                  from: this.callerApp,
                  visualizationRequests: this.visualizationRequests,
                },
              }
            );
          }
        } else {
          this.messageService.add({
            severity: "warn",
            life: 5000,
            summary: "Attenzione",
            detail: "Le mail non sono state trovate.",
          });
          this._filters = [];
        }
      });
    }
  }

  private loadDataFromDettaglioContatto(mails: string[], fn?: () => void) {
    this.loading = true;
    const projection = ENTITIES_STRUCTURE.rubrica.dettagliocontatto.standardProjections.DettaglioContattoWithIdContatto;
    const filtersAndSorts: FiltersAndSorts = new FiltersAndSorts();
    filtersAndSorts.addFilter(new FilterDefinition("idContatto.eliminato", FILTER_TYPES.not_string.equals, false));
    filtersAndSorts.addFilter(new FilterDefinition("idContatto.daVerificare", FILTER_TYPES.not_string.equals, false));
    filtersAndSorts.addFilter(new FilterDefinition("eliminato", FILTER_TYPES.not_string.equals, false));
    filtersAndSorts.addFilter(new FilterDefinition("tipo", FILTER_TYPES.not_string.equals, "EMAIL"));
    mails.forEach((mail) => {
      filtersAndSorts.addFilter(new FilterDefinition("tscol", FILTER_TYPES.not_string.equals, mail));
    });
    // filtersAndSorts.addFilter(new FilterDefinition("tscol", FILTER_TYPES.not_string.equals, mails.join(" ")));
    this.subscriptions.push(
      this.dettaglioContattoService.getData(projection, filtersAndSorts).subscribe(
        (res) => {
          this.loading = false;

          this.contactListService.contacts = res.results.map((result) => result.idContatto);
          // console.log("contacts: ", this.contactListService.contacts);
          // Ad ogni contatto aggiungo il suo indirizzo principale.
          this.contactListService.contacts.forEach((c) => {
            this.setMainAddressOnContact(c);
          });
        },
        (err) => {
          console.log("error");
          this.loading = false;
          this.messageService.add({
            severity: "error",
            summary: "Errore nel backend",
            detail: "Non è stato possibile fare la ricerca.",
          });
        }
      )
    );
  }

  /**
   * Viene cercato contatto passato tramite id e viene selezionato.
   * @param contattoDaSelezionare
   */
  private searchContactById(contattoDaSelezionare: Contatto) {
    this.filterBarSelected = this.filterItems[0];
    this._filters = [new FilterDefinition("id", FILTER_TYPES.not_string.equals, contattoDaSelezionare.id)];
    this.resetPaginationAndLoadData(() => {
      this.selectContactById(contattoDaSelezionare);
    });
  }

  /**
   * Viene selezionato il contatto passato. Se il contatto è presente torna true.
   * Altrimenti torna false.
   * @param contattoDaSelezionare
   */
  private selectContactById(contattoDaSelezionare: Contatto): boolean {
    if (contattoDaSelezionare) {
      const contact = this.contactListService.contacts.find((c) => c.id === contattoDaSelezionare.id);
      if (contact) {
        this.contactListService.selectedContacts = [contact];
        // console.log("selectContactById contacts: ", this.contactListService.selectedContacts);
        this.manageSelectionChanges();
        return true;
      }
    }
    return false;
  }

  onRestoreFromTrash(contact: Contatto) {
    const message: string = contact
      ? "Sei sicuro di voler ripristinare il contatto?"
      : "Sei sicuro di voler ripristinare i contatti selezionati?";
    this.confirmationService.confirm({
      message: message,
      header: "Conferma",
      icon: "pi pi-exclamation-triangle",
      key: "confirmation",
      accept: () => {
        this.contactListService.restoreContacts();
      },
      reject: () => {},
    });
    // this.contactListService.restoreContacts();
  }

  /**
   * Faccio partire la prima load dei contatti.
   */
  ngAfterViewInit() {
    this.getCurrentUrlAndLoadedContactAndScrollToContact();
  }

  /**
   * get data from contact readonly
   * CONTATTO loaded
   * previous URL
   * current URL
   */
  getCurrentUrlAndLoadedContactAndScrollToContact() {
    // const url = this.contactListService.urlFromOtherComponents$;

    this.subscriptions.push(
      this.contactListService.createdOrEditedContactLoadedFromContactReadOnlyComponent$.subscribe(
        (res: Contatto) => {
          const contact = res;
          if (this.previousUrl && contact && contact.id) {
            // console.log("getPreviousUrlAndLoadedContact 1");
            if (this.contactListService.checkTheUrlIfIncludesRoute(this.previousUrl, "editing")) {
              // console.log("getPreviousUrlAndLoadedContact 2");
              this.manageScrollContact(contact, this.previousUrl, "editing");
            }
          }
        },
        (err) => {
          console.log(err);
          this.messageService.add({
            severity: "warn",
            summary: "Attenzione",
            detail: "Non è stato possibile selezionare il contatto.",
          });
        }
      )
    );
  }

  private handleFiltersVisualization(): void {
    //se sono in modalità gruppi voglio vedere solo quelli
    if (this.visualizationRequests?.includes(VisualizationRequest.FILTER_GROUPS)) {
      this.filterItems = this.filterItems.filter((item) => item.label === "Gruppi");
      this.filterBarSelected = this.filterItems[0];
      this.onFilterBarSelected(this.filterBarSelected, null);
    }
  }

  /**
   * a lot of checks
   * change filterBar
   * scroll to contact or insert contact in TOP of the list
   * @param contact
   * @param url
   * @param segment
   */
  private manageScrollContact(contact: Contatto, url: string, segment: string) {
    if (contact && contact.id && this.contactListService.checkTheUrlIfIncludesRoute(url, segment)) {
      if (this.contactListService.checkifContactIsIntoList(contact, this.contactListService.contacts)) {
        // console.log('%c contact is in the list', 'background-color:blue;', contact);
      } else {
        // console.log('%c contact is NOT in the list', 'background-color:red;', contact);
        this.contactListService.checkAndInsertContactInTheList(contact, this.contactListService.contacts);
      }
      this.scrollAndSelectContact(contact);
    }
  }

  private scrollAndSelectContact(contact: Contatto) {
    requestAnimationFrame(() => {
      this.contactListService.selectedContacts = [contact];
      this.contactListService.scrollContactIntoView(contact);
    });
  }

  private selectTheFirstContactAndShowDetail(contacts: Contatto[]) {
    // console.log("dentro selectTheFirstContactAndShowDetail");

    if (contacts && contacts.length > 0) {
      // this.contactListService.selectedContacts = [contacts[0]];

      //this.contactListService.scrollContactIntoView(this.contactListService.selectedContacts[0]);
      if (this.contactListService.selectedContacts != null && this.contactListService.selectedContacts.length === 1) {
        // console.log("NAVIGATE");
        this.router.navigate(
          [
            "detail",
            {
              id: this.contactListService.selectedContacts[0].id,
              categoria: this.contactListService.selectedContacts[0].categoria,
            },
          ],
          {
            relativeTo: this.route,
            queryParams: {
              mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal",
              from: this.callerApp,
              visualizationRequests: this.visualizationRequests,
            },
          }
        );
      }
      this.contactListService.broadcastChangeFilterOnFilterBarAndLoadData(false);
    }
  }

  // selectTheRightFilterBar(contact: Contatto, filtersBar: FilterBarObj[]) {
  // 	console.log("filterBarSelected: ",this.filterBarSelected);
  // 	if (contact && contact.id) {
  // 		if (this.filterBarSelected.filter !== contact.categoria) {
  // 			const filterBarToSelect = filtersBar.filter((f:FilterBarObj)=> f.filter === contact.categoria);
  // 			this.onFilterBarSelected(filterBarToSelect[0], "");
  // 		}
  // 	}
  // }

  /**
   * Metodo che si occupa di resettare la ricerca contatti quando si preme la x
   */
  clearInput() {
    //this.searchContatti.ngModel = null;
    this.onEnter("", this.filterBarSelected);
  }

  /**
   * Metodo che si occupa di disiscriversi da tutte le subscription alla dismissione del componente
   */
  ngOnDestroy() {
    for (const s of this.subscriptions) {
      s.unsubscribe();
    }
    this.subscriptions = [];
  }
}

export enum FilterBar {
  GLOBALE = "GLOBALE",
  PERSONA = "PERSONA",
  STRUTTURA = "STRUTTURA",
  ESTERNO = "ESTERNO",
  GRUPPO = "GRUPPO",
  PUBBLICO = "PUBBLICO",
  RISERVATO = "RISERVATO",
  CREATO_DA_ME = "CREATO_DA_ME",
  DA_VALIDARE = "DA_VALIDARE",
  CESTINO = "CESTINO",
}

export class FilterBarObj {
  label: string;
  icon: string;
  filter: FilterBar;
}
