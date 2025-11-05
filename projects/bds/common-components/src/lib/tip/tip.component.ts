import { DatePipe } from "@angular/common";
import { Component, Input, OnDestroy, OnInit, ViewChild } from "@angular/core";
import { ColonnaBds, CsvExtractor, UtilityFunctions } from "@bds/common-tools";
import {
  ImportazioneDocumento,
  //ArchivioDetailView,
  Azienda,
  ConfigurazioneService,
  ParametroAziende,
  Struttura,
  StrutturaService,
  TipologieDocumentiTip,
  ArchivioDetailViewService,
  PersonaService,
  Persona,
  SessioneImportazione,
  SessioneImportazioneService,
  CODICI_RUOLO,
  Archivio,
  StatoImportazioneDocumento,
} from "@bds/internauta-model";
import { JwtLoginService, UtenteUtilities } from "@bds/jwt-login";
import {
  FilterDefinition,
  FiltersAndSorts,
  FILTER_TYPES,
  PagingConf,
  SortDefinition,
  SORT_MODES,
  AdditionalDataDefinition,
} from "@bds/next-sdr";
import { /* ConfirmationService, FilterMetadata, FilterService, */ LazyLoadEvent, MenuItem, MessageService } from "primeng/api";
import { FileUpload } from "primeng/fileupload";
import { Table } from "primeng/table";
import { Subscription } from "rxjs/internal/Subscription";
import { allColumns, tipologiaColumnsMap } from "./tip-utils/tip-constants";
import { buildLazyEventFiltersAndSorts } from "@bds/primeng-plugin";
import { ExtendedImportazioneDocumentoService } from "./extended-importazione-documento.service";
import { ExtendedImportazioneDocumento } from "./tip-utils/extended-importazione-documento";
import { SelectButtonOptionClickEvent } from "primeng/selectbutton";
import { DataOrganigrammaMode } from "../organigramma/organigramma.utils";

@Component({
  selector: "tool-importazione-pregressi",
  templateUrl: "./tip.component.html",
  styleUrls: ["./tip.component.scss"],
  standalone: false,
})
export class TipComponent implements OnInit, OnDestroy {
  @ViewChild("importaCSV") fileUploadInput: FileUpload;
  @ViewChild("dtCSV") dtCSV: Table;

  public dataOrganigrammaMode = DataOrganigrammaMode.NOW;

  public toolbarFunctionItems: MenuItem[] = [
    {
      label: "Scarica template CSV",
      disabled: false,
      items: [
        {
          label: "Protocolli in uscita",
          command: () => this.downloadTemplateCSV(TipologieDocumentiTip.PU),
        },
        {
          label: "Protocolli in entrata",
          command: () => this.downloadTemplateCSV(TipologieDocumentiTip.PE),
        },
        {
          label: "Delibere",
          command: () => this.downloadTemplateCSV(TipologieDocumentiTip.DELI),
        },
        {
          label: "Determine",
          command: () => this.downloadTemplateCSV(TipologieDocumentiTip.DETE),
        },
      ],
    },
    {
      label: "Scarica CSV con errori",
      disabled: false,
      command: () => this.downloadCSVError(),
    },
  ];
  public aziende: string[];
  public azienda: Azienda;
  public inEditingNomeImportazione: boolean = false;
  public tipologie: { value: string; label: string }[];
  public tipologieErrore: { value: string; label: string; class: string }[];
  public selectedErrore: { value: string; label: string; class: string }[] = [];
  public TipologieDocumentiTip = TipologieDocumentiTip;
  public tipologiaDocumento: TipologieDocumentiTip;
  public strutturaDefault: Struttura;
  public archivioDefault: Archivio;
  public vicarioDefault: Persona;
  public separatore: string;
  private columns: ColonnaBds[];
  public filteredColumns: ColonnaBds[];
  public isCsvLoaded: boolean = false;
  private utenteUtilitiesLogin: UtenteUtilities;
  public subscriptions: Subscription[] = [];
  public specificSubscriptions: Subscription[] = []; // Mi serve questo in aggiunta perché andrò a metterci specifiche sottoscrizioni che sono legate tra loro
  public uploadedFile: File;
  public namefile: string;
  public importaESalvaDisabled: boolean = true;
  public gruppoName: string = "";
  private someErrors: boolean = false;
  public rowsNumber: number = 50;
  private resetOggettiImportatiArrayLenght: boolean = false;
  public oggettiImportanti: ImportazioneDocumento[] = Array.from({ length: this.rowsNumber });
  private storedLazyLoadEvent: LazyLoadEvent = {};
  private pageConf: PagingConf = { mode: "LIMIT_OFFSET_NO_COUNT", conf: { limit: 0, offset: 0 } };
  public loading: boolean = false;
  private loadListSubscription: Subscription;
  public totalRecords: number;
  public j = JSON;
  public idSessioneImportazione: number;
  //private sessioneImportazione: SessioneImportazione;
  public filteredSessioniAzienda: SessioneImportazione[] = [];
  public sessioneImportazioneSelezionata: SessioneImportazione;
  public loggedUserIsImportatorePregressi = false;
  public idAziendeSceglibili = [];
  public activeSpinner: boolean = false;
  private preEditValue: string = "";
  public rinomina: string = "";
  public rinominaBool: boolean = false;
  public arrayStatiPerBlocco = [StatoImportazioneDocumento.GIA_IMPORTATO, StatoImportazioneDocumento.IMPORTATO];

  public tooltipStruttura =
    "Rappresenta la struttura che sarà inserita quando è necessario inserire una struttura e questa non è stata passata nel CSV, oppure non è possibile reperirla sul database.";
  public tooltipFascicolo =
    "Rappresenta il fascicolo in cui il pregresso verrà fascicolato se non si trova la fascicolazione indicata nel CSV.";

  @Input() set data(data: any) {
    if (data.idSessioneImportazione) {
      // Prima carico la sessione, per vedere a che azienda appartiene, in modo da controlalre che l'utente sia IP per questa azienda.
      // Se tutto va bene poi faccio la loaddata
      this.loadSessioneImportazione(data.idSessioneImportazione);
    }
  }

  constructor(
    private configurazioneService: ConfigurazioneService,
    private strutturaService: StrutturaService,
    private personaService: PersonaService,
    private messageService: MessageService,
    //private confirmationService: ConfirmationService,
    private loginService: JwtLoginService,
    private datepipe: DatePipe,
    private extendedImportazioneDocumentoService: ExtendedImportazioneDocumentoService,
    private archivioDetailViewService: ArchivioDetailViewService,
    private sessioneImportazioneService: SessioneImportazioneService
  ) {}

  ngOnInit(): void {
    this.columns = allColumns;

    // Tipologia iniziale
    this.tipologie = [
      //Object.values(TipologieDocumentiTip).map;
      { value: "PROTOCOLLO_IN_USCITA", label: "Protocollo in uscita" },
      { value: "PROTOCOLLO_IN_ENTRATA", label: "Protocollo in entrata" },
      { value: "DELIBERA", label: "Delibera" },
      { value: "DETERMINA", label: "Determina" },
    ];
    this.tipologieErrore = [
      { value: "INFO", label: "Info", class: "class-info" },
      { value: "WARNING", label: "Warning", class: "class-warning" },
      { value: "ERROR", label: "Error", class: "class-error" },
      { value: "IMPORTATI", label: "Importati", class: "class-importati" },
    ];
    // //partiamo con tutti i filtri selezionati ma non quello degli importati
    // this.selectedErrore=[
    //   {value: 'INFO', label: "Info", class: "class-info"},
    //   {value: 'WARNING', label: "Warning", class: "class-warning"},
    //   {value: 'ERROR', label: "Error", class: "class-error"},
    // ]
    this.tipologiaDocumento = null;
    this.onChangeTipologia();

    // Separatore iniziale
    this.separatore = ";";

    // Carico utente e configurazioni di default
    this.subscriptions.push(
      this.loginService.loggedUser$.subscribe((utenteUtilities: UtenteUtilities) => {
        this.utenteUtilitiesLogin = utenteUtilities;
        if (this.utenteUtilitiesLogin.hasRole(CODICI_RUOLO.IP) || this.utenteUtilitiesLogin.hasRole(CODICI_RUOLO.SD)) {
          this.loggedUserIsImportatorePregressi = true;
          utenteUtilities.getUtente().aziende.forEach((a) => {
            if (
              this.utenteUtilitiesLogin.hasRole(CODICI_RUOLO.IP, a.codice) ||
              this.utenteUtilitiesLogin.hasRole(CODICI_RUOLO.SD)
            ) {
              this.idAziendeSceglibili.push(a.id);
              if (a.id === utenteUtilities.getUtente().aziendaLogin.id) {
                if (!this.idSessioneImportazione) {
                  this.initialResourcesLoad(utenteUtilities.getUtente().aziendaLogin);
                }
              }
            }
          });
        }
      })
    );
  }

  /**
   * Metodo che, data una azienda, carica i valori defautl di struttura, archivio e vicario.
   * @param azienda
   */
  private initialResourcesLoad(azienda: Azienda): void {
    // Azienda iniziale
    this.azienda = azienda;
    // Struttura iniziale
    this.loadSessioneImportazioneByIdAzienda(this.azienda);
    this.loadStrutturaDefault();
    // Fascicolo iniziale
    this.loadArchivioDefault();
    // Vicario default
    this.loadVicarioDefault();
  }

  public loadSessioneImportazioneByIdAzienda(azienda: Azienda) {
    const filtersAndSorts = new FiltersAndSorts();
    filtersAndSorts.addFilter(new FilterDefinition("idAzienda", FILTER_TYPES.not_string.equals, azienda.id));
    filtersAndSorts.addSort(new SortDefinition("id", SORT_MODES.desc));
    this.subscriptions.push(
      this.sessioneImportazioneService.getData(null, filtersAndSorts, null).subscribe((res: { results: any[] }) => {
        if (res && res.results) {
          this.filteredSessioniAzienda = res.results;
          this.sessioneImportazioneSelezionata = this.filteredSessioniAzienda[0];
          this.loadSessioneImportazione(this.sessioneImportazioneSelezionata.id);
        } else {
          this.filteredSessioniAzienda = [];
        }
      })
    );
  }

  public rivalidaPregressi() {
    if (this.idSessioneImportazione) {
      this.subscriptions.push(
        this.extendedImportazioneDocumentoService.rivalidaSessione(this.idSessioneImportazione).subscribe({
          next: (data: any) => {
            this.activeSpinner = false;
            console.log(data);
            this.messageService.add({
              severity: "success",
              key: "tipToast",
              summary: "Rivalidazione dei dati",
              detail: `La validazione dei dati è avvenuta con successo, controlla le righe per visualizzare eventuali errori`,
            });
            this.resetPaginationAndLoadData();
          },
          error: (err) => {
            this.activeSpinner = false;
            this.messageService.add({
              severity: "error",
              key: "tipToast",
              summary: "Attenzione",
              detail: `Si è verificato un errore nell'importazione, contattare Babelcare`,
            });
            console.log(err);
          },
        })
      );
    }
  }

  private loadSessioneImportazione(idSessioneImportazione: number): void {
    this.subscriptions.push(
      this.sessioneImportazioneService
        .getByIdHttpCall(
          idSessioneImportazione,
          "SessioneImportazioneWithIdArchivioDefaultAndIdAziendaAndIdPersonaVicarioDefaultAndIdStrutturaDefault"
        )
        .subscribe((sessione: SessioneImportazione) => {
          if (this.idAziendeSceglibili.includes(sessione.fk_idAzienda.id)) {
            this.idSessioneImportazione = idSessioneImportazione;
            this.sessioneImportazioneSelezionata = sessione;
            this.azienda = sessione.idAzienda;
            this.rinomina = this.sessioneImportazioneSelezionata.nome;
            this.rinominaBool = true;
            // Mi desottoscrivo dalle sottoscrizioni che a questo punto non mi interessano più
            if (this.specificSubscriptions) {
              this.specificSubscriptions.forEach((s) => s.unsubscribe());
            }
            this.specificSubscriptions = [];

            this.strutturaDefault = sessione.idStrutturaDefault;
            this.archivioDefault = sessione.idArchivioDefault;
            this.vicarioDefault = sessione.idPersonaVicarioDefault;

            this.tipologiaDocumento = sessione.tipologia as TipologieDocumentiTip;
            this.loadColumnByTipolgia();
            this.resetPaginationAndLoadData();
          } else {
            this.idSessioneImportazione = null;
          }
        })
    );
  }

  public onRinomina() {
    this.rinomina = this.rinomina
      .replace(/\s/g, "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    if (this.rinomina.length > 0) {
      const sessioneDaSalvare = new SessioneImportazione();
      sessioneDaSalvare.id = this.sessioneImportazioneSelezionata.id;
      sessioneDaSalvare.version = this.sessioneImportazioneSelezionata.version;
      sessioneDaSalvare.nome = this.rinomina;
      this.subscriptions.push(
        this.sessioneImportazioneService
          .patchHttpCall(sessioneDaSalvare, this.sessioneImportazioneSelezionata.id)
          .subscribe((sessioneRinominata: SessioneImportazione) => {
            this.rinominaBool = true;
            this.sessioneImportazioneSelezionata = sessioneRinominata;
          })
      );
    }
  }

  /**
   * Metodo che viene lanciato quando si modifica una cella della tabella.
   * NB: nell'interceptor del backend viene poi validata la riga
   */
  public onEdit(event: any, dove: string): void {
    switch (dove) {
      case "init":
        this.preEditValue = event.data[event.field];
        console.log(this.preEditValue);
        break;
      case "complete":
        console.log(this.preEditValue);
        if (this.preEditValue !== event.data[event.field]) {
          //faccio partire la patch per salvare la modifica appena fatta
          const rigaToUpdate: ImportazioneDocumento = {
            id: event.data.id,
            version: event.data.version,
            stato: StatoImportazioneDocumento.VALIDARE,
            errori: null,
          } as ImportazioneDocumento;
          rigaToUpdate[event.field] = event.data[event.field];
          const additionalData: AdditionalDataDefinition = new AdditionalDataDefinition("valida", "true");
          this.subscriptions.push(
            this.extendedImportazioneDocumentoService
              .patchHttpCall(rigaToUpdate, event.data.id, null, [additionalData])
              .subscribe((rigaAggiornata: ExtendedImportazioneDocumento) => {
                this.oggettiImportanti[event.index] = this.setCustomProperties([rigaAggiornata])[0];
                this.oggettiImportanti = [...this.oggettiImportanti];
              })
          );
        }
        break;
      case "cancel":
        break;
    }
    console.log(event);
  }

  public onLazyLoad(event: LazyLoadEvent): void {
    /* if (!this.idSessioneImportazione) {
      if (event.forceUpdate && !this.storedLazyLoadEvent.forceUpdate) {
        this.storedLazyLoadEvent = event;
      }
      return;
    } */

    console.log(`---------------------------------------------------------------`);
    console.log(`Chiedo ${event.rows} righe con offset di ${event.first}`);

    if (event.first % this.rowsNumber !== 0) {
      console.log(`Offset non corretto, non cairco i dati`);
      return;
    }

    if (event.first === 0 && event.rows === this.rowsNumber) {
      this.resetOggettiImportatiArrayLenght = true;
    }

    this.storedLazyLoadEvent = event;
    this.loadData();
  }

  public onSelectButtonErrore(event: SelectButtonOptionClickEvent) {
    debugger;
    if (this.idSessioneImportazione) {
      setTimeout(() => {
        this.loadData();
      }, 0);
    }
  }

  /**
   * Metodo da lanciare per fare il caricamento della tabella.
   * NB:
   */
  private loadData(): void {
    if (this.idSessioneImportazione) {
      this.loading = true;
      this.pageConf.conf = {
        limit: this.storedLazyLoadEvent.rows,
        offset: this.storedLazyLoadEvent.first,
      };
      if (this.loadListSubscription) {
        this.loadListSubscription.unsubscribe();
        this.loadListSubscription = null;
      }
      const lazyFiltersAndSorts: FiltersAndSorts = buildLazyEventFiltersAndSorts(
        this.storedLazyLoadEvent,
        this.filteredColumns,
        this.datepipe
      );
      const filtersAndSorts: FiltersAndSorts = this.buildCustomFilterAndSort();

      if (this.resetOggettiImportatiArrayLenght) {
        this.resetOggettiImportatiArrayLenght = false;
        if (this.oggettiImportanti.length !== this.rowsNumber) {
          this.oggettiImportanti = Array.from({ length: this.rowsNumber });
        }
      }

      // TODO: uso qui importazioneDocumentoService, ma in realtà a seconda del tipo scelto si userà un service diverso.
      // per il momento facciamo i docuemtni quindi ok così
      this.loadListSubscription = this.extendedImportazioneDocumentoService
        .getData(
          null, //projection
          filtersAndSorts,
          lazyFiltersAndSorts,
          this.pageConf
        )
        .subscribe({
          next: (data: any) => {
            this.totalRecords = data.page.totalElements;
            this.loading = false;

            const elementiCaricati = this.setCustomProperties(data.results);
            const existAnotherElementNext: boolean = data.page.totalPages > 1;
            if (this.storedLazyLoadEvent.first + this.rowsNumber === this.oggettiImportanti.length) {
              console.log(`Sto riempendo l'intero array, forse dovrò espanderlo`);
              // Se la lunghezza dei dati caricati è uguale a quanto richiesto, allora ho caricato tutti i dati richiesti
              if (elementiCaricati.length === this.storedLazyLoadEvent.rows) {
                if (existAnotherElementNext) {
                  // Devo espandere l'array di altri this.rowsNumber posti perchè non ho ancora caricato tutti i dati
                  console.log(
                    `In questo momento l'array è lungo ${this.oggettiImportanti.length}, gli do altri ${this.rowsNumber} posti`
                  );
                  Array.prototype.splice.apply(this.oggettiImportanti, [
                    this.storedLazyLoadEvent.first,
                    this.storedLazyLoadEvent.rows,
                    ...[...elementiCaricati, ...Array.from({ length: this.rowsNumber })],
                  ]);
                } else {
                  console.log(`In questo momento l'array è lungo ${this.oggettiImportanti.length}, ha raggiunto la fine`);
                  Array.prototype.splice.apply(this.oggettiImportanti, [
                    this.storedLazyLoadEvent.first,
                    this.storedLazyLoadEvent.rows,
                    ...elementiCaricati,
                  ]);
                }
              } else {
                // Ho trovato meno righe di quante cercate, ho raggiuto il fondo della lista
                console.log(
                  `In questo momento l'array è lungo ${
                    this.oggettiImportanti.length
                  }, ma sono arrivato in fondo devo togliergli ${this.rowsNumber - elementiCaricati.length} posti`
                );
                Array.prototype.splice.apply(this.oggettiImportanti, [
                  this.storedLazyLoadEvent.first,
                  this.rowsNumber,
                  ...elementiCaricati,
                ]);
                console.log(`Adesso l'array è lungo ${this.oggettiImportanti.length}`);
              }
            } else {
              console.log(`Caricamento semplice`);
              Array.prototype.splice.apply(this.oggettiImportanti, [
                this.storedLazyLoadEvent.first,
                this.storedLazyLoadEvent.rows,
                ...elementiCaricati,
              ]);
            }

            this.dtCSV.scroller.setSize();
            this.dtCSV.scroller.setSpacerSize();

            //trigger change detection
            this.storedLazyLoadEvent.forceUpdate();

            // Serve ad attivare il pulsante per il trasferimento in edi dei documenti
            if (this.oggettiImportanti && this.oggettiImportanti.length > 0) {
              this.importaESalvaDisabled = false;
            }
          },
          error: (err) => {
            this.messageService.add({
              severity: "warn",
              key: "tipToast",
              summary: "Attenzione",
              detail: `Si è verificato un errore nel caricamento, contattare Babelcare`,
            });
            console.log(err);
          },
        });
    }
  }

  private setCustomProperties(rows: ImportazioneDocumento[]): ExtendedImportazioneDocumento[] {
    const extendedImportazioneDocumentoList: ExtendedImportazioneDocumento[] = rows as ExtendedImportazioneDocumento[];
    extendedImportazioneDocumentoList.forEach((r: ExtendedImportazioneDocumento) => {
      Object.setPrototypeOf(r, ExtendedImportazioneDocumento.prototype);
      r.statoVisualizzazione = r.stato as string;
      r.bodyClasses = null;
      r.bodyTooltip = null;
    });
    return extendedImportazioneDocumentoList;
  }

  /**
   * Creazione dei filtri custom per il caricamento dei docuemnti da importare
   * @returns
   */
  private buildCustomFilterAndSort(): FiltersAndSorts {
    const filterAndSort = new FiltersAndSorts();
    filterAndSort.addSort(new SortDefinition("errori", SORT_MODES.desc));
    filterAndSort.addFilter(
      new FilterDefinition("idSessioneImportazione.id", FILTER_TYPES.not_string.equals, this.idSessioneImportazione)
    );
    console.log(this.selectedErrore);
    this.selectedErrore.forEach((element) => {
      debugger;
      switch (element.value) {
        case "INFO":
          filterAndSort.addFilter(
            new FilterDefinition("stato", FILTER_TYPES.not_string.equals, StatoImportazioneDocumento.IMPORTARE)
          );
          filterAndSort.addFilter(
            new FilterDefinition("stato", FILTER_TYPES.not_string.equals, StatoImportazioneDocumento.VALIDARE)
          );
          break;
        case "WARNING":
          filterAndSort.addFilter(
            new FilterDefinition("stato", FILTER_TYPES.not_string.equals, StatoImportazioneDocumento.ANOMALIA_IMPORTAZIONE)
          );
          filterAndSort.addFilter(
            new FilterDefinition("stato", FILTER_TYPES.not_string.equals, StatoImportazioneDocumento.ANOMALIA_VALIDAZIONE)
          );
          break;
        case "ERROR":
          filterAndSort.addFilter(
            new FilterDefinition("stato", FILTER_TYPES.not_string.equals, StatoImportazioneDocumento.ERRORE_IMPORTAZIONE)
          );
          filterAndSort.addFilter(
            new FilterDefinition("stato", FILTER_TYPES.not_string.equals, StatoImportazioneDocumento.ERRORE_VALIDAZIONE)
          );
          break;
        case "IMPORTATI":
          filterAndSort.addFilter(
            new FilterDefinition("stato", FILTER_TYPES.not_string.equals, StatoImportazioneDocumento.GIA_IMPORTATO)
          );
          filterAndSort.addFilter(
            new FilterDefinition("stato", FILTER_TYPES.not_string.equals, StatoImportazioneDocumento.IMPORTATO)
          );
          break;
      }
    });
    return filterAndSort;
  }

  /**
   * Per lanciare la servlet di importazione dei documenti pregressi
   */
  public importaPregressi(): void {
    this.activeSpinner = true;
    this.importaESalvaDisabled = true;
    if (this.idSessioneImportazione) {
      this.subscriptions.push(
        this.extendedImportazioneDocumentoService.lanciaImportazioneSessione(this.idSessioneImportazione).subscribe({
          next: (data: any) => {
            this.activeSpinner = false;
            console.log(data);
            this.messageService.add({
              severity: "success",
              key: "tipToast",
              summary: "Trasferimento dati",
              detail: `L'importazione dei dati è avvenuta con successo, controlla le righe per visualizzare eventuali errori`,
            });
            this.resetPaginationAndLoadData();
          },
          error: (err) => {
            this.activeSpinner = false;
            this.messageService.add({
              severity: "error",
              key: "tipToast",
              summary: "Attenzione",
              detail: `Si è verificato un errore nell'importazione, contattare Babelcare`,
            });
            console.log(err);
          },
        })
      );
    }
  }

  /**
   * Carica le colonne da visualizzare in base alla tipologiaDocumento settata
   * Le colonne sono inserite nell'array filteredColumns
   */
  private loadColumnByTipolgia() {
    if (this.tipologiaDocumento) {
      const columns = tipologiaColumnsMap[this.tipologiaDocumento.valueOf()];
      this.filteredColumns = this.columns.filter((c) => columns.indexOf(c.field) >= 0);
    }
  }

  public onChangeTipologia() {
    // Seleziona le giuste colonne per la tabella, e svuota le colonne importate
    // todo: dovra creare una nuova sessione di importazione
    this.loadColumnByTipolgia();

    this.sessioneImportazioneSelezionata = null;
    this.idSessioneImportazione = null;
    this.oggettiImportanti = [];
  }

  private loadArchivioDefault(): void {
    this.subscriptions.push(
      this.configurazioneService
        .getParametriAziende("idArchivioDefaultPregresso", ["gediInt"], [this.azienda.id])
        .subscribe((parametriAziende: ParametroAziende[]) => {
          if (parametriAziende && parametriAziende[0]) {
            const filterAndSort = new FiltersAndSorts();
            filterAndSort.addFilter(new FilterDefinition("id", FILTER_TYPES.not_string.equals, parametriAziende[0].valore));
            this.specificSubscriptions.push(
              this.archivioDetailViewService.getData(null, filterAndSort).subscribe((data) => {
                this.archivioDefault = <Archivio>data.results[0];
              })
            );
          }
        })
    );
  }

  /**
   * Metodo per caricare la struttura di default
   */
  private loadStrutturaDefault(): void {
    this.subscriptions.push(
      this.configurazioneService
        .getParametriAziende("idStrutturaDefaultPregresso", ["gediInt"], [this.azienda.id])
        .subscribe((parametriAziende: ParametroAziende[]) => {
          if (parametriAziende && parametriAziende[0]) {
            const filterAndSort = new FiltersAndSorts();
            filterAndSort.addFilter(new FilterDefinition("id", FILTER_TYPES.not_string.equals, parametriAziende[0].valore));
            this.specificSubscriptions.push(
              this.strutturaService.getData(null, filterAndSort).subscribe((data) => {
                this.strutturaDefault = <Struttura>data.results[0];
              })
            );
          }
        })
    );
  }

  /**
   * Metodo che serve a caricare il Vicario di default
   */
  private loadVicarioDefault(): void {
    this.subscriptions.push(
      this.configurazioneService
        .getParametriAziende("idVicarioDefaultPregresso", ["gediInt"], [this.azienda.id])
        .subscribe((parametriAziende: ParametroAziende[]) => {
          if (parametriAziende && parametriAziende[0]) {
            const filterAndSort = new FiltersAndSorts();
            filterAndSort.addFilter(new FilterDefinition("id", FILTER_TYPES.not_string.equals, parametriAziende[0].valore));
            this.specificSubscriptions.push(
              this.personaService.getData(null, filterAndSort).subscribe((data) => {
                this.vicarioDefault = <Persona>data.results[0];
              })
            );
          }
        })
    );
  }

  /**
   * Metodo
   */
  public onChangeAzienda() {
    this.sessioneImportazioneSelezionata = null;
    this.loadVicarioDefault();
    this.loadArchivioDefault();
    this.loadStrutturaDefault();
  }

  /**
   * Funzione che genera il CSV template a partire dalla tipologia
   * @param tipo: TipologieDocumentiTip parametro che indica la tipologia che si vuole scaricare
   *
   */
  public downloadTemplateCSV(tipo: TipologieDocumentiTip) {
    //creo tabella temporanea
    const tableTemp = {} as Table;
    tableTemp.columns = [];
    //di tutte le colonne ci metto solo quelle della tipologia voluta, tranne la colonna stato
    allColumns.forEach((a) => {
      if (tipologiaColumnsMap[tipo].includes(a.field) && a.header !== "Stato") {
        const column = {
          field: a.field,
          header: a.header.normalize("NFD").replace(/[\u0300-\u036f]/g, ""),
        } as ColonnaBds;
        tableTemp.columns.push(column);
      }
    });

    tableTemp.csvSeparator = ";";
    tableTemp.exportFilename = "template_csv_" + tipo;
    const extractor = new CsvExtractor();
    extractor.exportCsv(tableTemp);
  }

  public onError(event) {
    // Called when file upload fails
    console.log("onError");
    this.messageService.add({
      severity: "error",
      summary: "Errore",
      detail: "C'è stato un errore nel caricamento del CSV, contattare l'help desk",
    });
  }

  /**
   * Gestore dell'upload del CSV
   * @param event
   */
  public uploadHandler(event) {
    console.log("uploadHandler");
    this.activeSpinner = true;
    this.subscriptions.push(
      this.extendedImportazioneDocumentoService
        .uploadCSVPregressi(
          this.idSessioneImportazione,
          event.files[0],
          this.azienda,
          this.tipologiaDocumento,
          this.strutturaDefault,
          this.archivioDefault,
          this.separatore,
          this.vicarioDefault
        )
        .subscribe({
          next: (data: any) => {
            this.sessioneImportazioneSelezionata = data?.body;
            this.idSessioneImportazione = this.sessioneImportazioneSelezionata?.id;
            this.rinominaBool = true;
            this.rinomina = this.sessioneImportazioneSelezionata.nome;
          },
          error: (err) => {
            this.messageService.add({
              severity: "warn",
              key: "tipToast",
              sticky: true,
              closable: true,
              summary: "Attenzione",
              detail: `Si è verificato un errore nel caricamento del CSV: ${err.error.message}`,
            });
            console.log(err);
            this.activeSpinner = false;
            this.fileUploadInput.clear();
          },
          complete: () => {
            this.activeSpinner = false;
            this.messageService.add({
              severity: "success",
              key: "tipToast",
              summary: "Caricamento CSV",
              detail: `Il CSV è stato caricato con successo. Controlla lo stato di validazione di ogni riga.`,
            });
            this.resetPaginationAndLoadData();
            this.fileUploadInput.clear();
          },
        })
    );
  }

  /**
   * Controlla che il file abbia errori, e se li ha, chiede se si vuole scaricare prima di resettare. In ogni caso, dopo inizia l'upload.
   * @param uploading
   */
  /* public checkFileAndReset(uploading?: boolean): void {
    if (this.someErrors) {
      const message: string = "Così facendo eliminerai i dati nella tabella. Scaricare il csv degli errori?";
      this.confirmationService.confirm({
        message: message,
        header: "Conferma",
        icon: "pi pi-exclamation-triangle",
        key: "confirmation",
        accept: () => {
          if (uploading) {
            this.fileUploadInput.onBasicUploaderClick();
          }
        },
        reject: () => {
          if (uploading) {
            this.fileUploadInput.onBasicUploaderClick();
          }
        },
      });
    } else {
      // this.onFileReset();
      if (uploading) {
        this.fileUploadInput.onBasicUploaderClick();
      }
    }
  } */

  /**
   * metodo che si usa per scaricare il csv degli errori della sessione
   */
  public downloadCSVError() {
    this.idSessioneImportazione;
    this.subscriptions.push(
      this.extendedImportazioneDocumentoService.downloadCSVError(this.idSessioneImportazione).subscribe({
        next: (data: any) => {
          console.log(data);
          this.messageService.add({
            severity: "success",
            key: "tipToast",
            summary: "Scaricamento avvenuto con successo",
            detail: `Lo scaricamento del csv che contiene la descrizione degli errori è avvenuta con successo.`,
          });
          UtilityFunctions.downLoadFile(data, "text/csv", "errore.csv", false);
        },
        error: (err) => {
          console.log(err);
          this.messageService.add({
            severity: "error",
            key: "tipToast",
            summary: "Attenzione",
            detail: `Si è verificato un errore nello scaricamento del csv con gli errori, contattare Babelcare`,
          });
        },
      })
    );
  }

  /**
   * TODO:
   * Funzione che si occupa di fare il clear di tutti i filtri della tabella.
   * In particolare quelli delle autocomplete che sono "separati" dal semplice
   * table.reset() vengono fatti a patto che quell'autocomplete esista.
   * @param table
   */
  public clear(): void {}

  /**
   * Dall'html è stato scelto un archivio su cui poi verrà archiviata la pec.
   * @param arch
   */
  public archivioSelectedEvent(archivio: any) {
    this.archivioDefault = archivio as Archivio;
  }

  /**
   * Metodo che toglie il sort dalle colonne della tabella.
   * In particolare è usata dagli input dei campi che quando usati ordinano per ranking
   */
  public removeSort(): void {
    this.dtCSV.sortField = null;
    this.dtCSV.sortOrder = null;
    this.dtCSV.tableService.onSort(null);
  }

  /**
   * Metodo di supporto per l'autocomplete delle sessioni, riempie filteredSessioniAzienda
   * @param event
   */
  public filterSessioniAzienda(event: any) {
    const filtersAndSorts = new FiltersAndSorts();
    if (event.query) {
      filtersAndSorts.addFilter(new FilterDefinition("descrizione", FILTER_TYPES.string.containsIgnoreCase, event.query));
    }

    filtersAndSorts.addFilter(new FilterDefinition("idAzienda", FILTER_TYPES.not_string.equals, this.azienda.id));
    filtersAndSorts.addSort(new SortDefinition("version", SORT_MODES.desc));
    this.subscriptions.push(
      this.sessioneImportazioneService.getData(null, filtersAndSorts, null).subscribe((res: { results: any[] }) => {
        if (res && res.results) {
          this.filteredSessioniAzienda = res.results;
        } else {
          this.filteredSessioniAzienda = [];
        }
      })
    );
  }

  /**
   * Metodo per svuotare la sessione
   */
  public onClearSession(): void {
    this.oggettiImportanti = [];
    this.sessioneImportazioneSelezionata = null;
    this.idSessioneImportazione = null;
    this.rinominaBool = false;
    this.rinomina = "";
    this.tipologiaDocumento = null;
    this.filteredColumns = null;
    this.importaESalvaDisabled = true;
  }

  public onSelectSession(idSessione: number): void {
    this.loadSessioneImportazione(idSessione);
  }

  ngOnDestroy() {
    if (this.subscriptions) {
      this.subscriptions.forEach((s) => s.unsubscribe());
    }
    this.subscriptions = [];

    if (this.specificSubscriptions) {
      this.specificSubscriptions.forEach((s) => s.unsubscribe());
    }
    this.specificSubscriptions = [];
  }

  /**
   * TODO
   * Metodo che intercetta la ricerca globale. E' solo un passa carte.
   * Di fatto poi scatta l'onLazyLoad
   * @param event
   * @param matchMode
   */
  public applyFilterGlobal(event: Event, matchMode: string) {
    if (this.idSessioneImportazione) {
      const stringa: string = (event.target as HTMLInputElement).value;
      if (!!!stringa || stringa === "") {
        //this.removeSort();
      } else {
        // this.livelloValue = this.livelliFiltrabili.find(l => l.label === "Tutti").value;
        // this.dropdownLivello.writeValue(this.livelloValue);
        // this.dataTable.filters["livello"] = { value: this.dropdownLivello.value, matchMode: "in" };
      }
      this.dtCSV.filterGlobal(stringa, matchMode);
    }
  }

  /**
   * Risetta la configurazione pagine e chiama la laoddata
   * Mantiene i filtri
   */
  public resetPaginationAndLoadData(): void {
    this.resetOggettiImportatiArrayLenght = true;
    if (!!!this.storedLazyLoadEvent) {
      this.storedLazyLoadEvent = {};
    }
    this.storedLazyLoadEvent.first = 0;
    this.storedLazyLoadEvent.rows = this.rowsNumber;

    this.loadData();
  }
}
