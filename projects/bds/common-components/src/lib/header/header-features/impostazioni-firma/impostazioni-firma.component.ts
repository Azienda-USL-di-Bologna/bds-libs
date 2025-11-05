import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild, ViewEncapsulation } from "@angular/core";
import {
  BaseUrls,
  BaseUrlType,
  ConfigurazioneService,
  DominioAruba,
  ENTITIES_STRUCTURE,
  FirmePersona,
  FirmePersonaService,
  Persona,
  TramiteFirma,
} from "@bds/internauta-model";
import { JwtLoginService, UtenteUtilities } from "@bds/jwt-login";
import {
  AdditionalDataDefinition,
  BatchOperation,
  BatchOperationTypes,
  FilterDefinition,
  FiltersAndSorts,
  FILTER_TYPES,
  NextSdrEntity,
  SortDefinition,
  SORT_MODES,
} from "@bds/next-sdr";
import { MessageService } from "primeng/api";
import { Table } from "primeng/table";
import { Subscription } from "rxjs";
import { aruba, mapAllEnum, modalita, providers, tipi, infocert, namirial, medas } from "./dizionari";
import { ImpostazioniFirmaService } from "./impostazioni-firma.service";
import { AutoComplete, AutoCompleteCompleteEvent, AutoCompleteSelectEvent } from "primeng/autocomplete";
import { InputText } from "primeng/inputtext";

@Component({
    // tslint:disable-next-line:component-selector
    selector: "impostazioni-firma",
    templateUrl: "./impostazioni-firma.component.html",
    styleUrls: ["./impostazioni-firma.component.scss"],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
export class ImpostazioniFirmaComponent implements OnInit {
  // Importo dei dizionari utili per l'html
  tipi = tipi;
  mapAllEnum = mapAllEnum;
  modalita = modalita;
  providers = providers;
  aruba = aruba;
  infocert = infocert;
  namirial = namirial;
  medas = medas;

  // Proprietà della classe
  public dominiAruba: DominioAruba[];
  public firme: FirmePersona[] = [];
  public firmaSelezionata: FirmePersona;
  public expandedRows: { [s: string]: boolean } = {};
  public cols: any[];
  public filteredDomini = [];
  public filteredModalita = [];
  public filteredTipi = [];
  public filteredDispositivi = [];
  public filteredConfigurazioni = [];
  public password: string;
  public isSavedCredential = false;
  public showPasswordField = false;

  public configurazione: ProvidersInfo;
  public userSignSelected: any = {};
  public userSigns: any[];
  providersInfo: ProvidersInfo[] = [];

  private subscriptions: Subscription[] = [];
  private utenteUtilities: UtenteUtilities;
  private savingTimeout;

  @ViewChild("dt", {}) private dt: Table;
  @ViewChild("autocompletecertificato", {}) private autocompletecertificato: AutoComplete;
  @ViewChild("usernameInput") private usernameInput: InputText & ElementRef; // ho dovuto mettere & ElementRef altrimenti non potevo fare .nativeElement

  constructor(
    private firmePersonaService: FirmePersonaService,
    private impostazioniFirmaService: ImpostazioniFirmaService,
    private configurazioneService: ConfigurazioneService,
    private messageService: MessageService,
    private loginService: JwtLoginService,
    private cdr: ChangeDetectorRef
  ) {
    // Mi carico l'utente connesso
    this.subscriptions.push(
      this.loginService.loggedUser$.subscribe((utenteUtilities: UtenteUtilities) => {
        this.utenteUtilities = utenteUtilities;
      })
    );
  }

  ngOnInit() {
    this.loadDominiFirma();
    this.loadProvidersInfo();

    this.cols = [
      { field: "tipo", header: "Tipo" },
      { field: "tramite", header: "Modalità/Provider" },
    ];
  }

  private loadDominiFirma() {
    this.subscriptions.push(
      this.impostazioniFirmaService.getDominiAruba().subscribe((res) => {
        this.dominiAruba = res || [];
        this.loadFirmePersona();
      })
    );
  }

  onConfigurazioneSelect(event: AutoCompleteSelectEvent, rowData: FirmePersona) {
    rowData.additionalData.hostId = this.providersInfo.find((p) => p.descrizione === event.value).hostId;
    //rowData.additionalData.hostId = this.aziendeConfigurations.
  }

  onTipiSelect(event, rowData: FirmePersona) {
    rowData.tipo = event.value.value;
    if (rowData.tipo === "REMOTA") {
      this.loadProvidersInfo();
    }
  }

  onModalitaSelect(event, rowData: FirmePersona) {
    rowData.tramite = event.value.value;
    this.saveFirmaPersona(rowData);
    if (rowData.tramite === "INFOCERT") {
      this.filterConfigurazioni(rowData.tramite);
    }
  }

  /* onDispositivoSelect(event, rowData) {
    rowData.dispositivoTransient = event.value;
    rowData.additionalData.autenticazione = event;
  } */

  /**
   * Carica la lista dei providers supportati dalle aziende a cui l'utente appartiene.
   */
  loadProvidersInfo() {
    this.configurazioneService.getProvidersFirmaRemota().subscribe((res) => {
      this.providersInfo = res;
    });
  }

  /**
   * Fa il load delle firme della persona connessa.
   * Setta la firma selezionata ed eventualmente la espande.
   */
  private loadFirmePersona() {
    const filtersAndSorts: FiltersAndSorts = new FiltersAndSorts();
    filtersAndSorts.addFilter(
      new FilterDefinition("idPersona.id", FILTER_TYPES.not_string.equals, this.utenteUtilities.getUtente().idPersona.id)
    );
    filtersAndSorts.addSort(new SortDefinition("id", SORT_MODES.asc));
    this.firmePersonaService.getData("FirmePersonaWithPlainFields", filtersAndSorts, null, null).subscribe((res) => {
      console.log("res", res.results);
      this.firme = res.results || [];
      // ciclo le firme e aggiungo all'occorrenza la chiave dominioTransiet e l'altra
      this.firme.forEach((f) => {
        if (f.tipo === "REMOTA") {
          if (f.additionalData && f.additionalData.dominio) {
            f["dominioTransient"] = this.dominiAruba.find((d) => d.codice === f.additionalData.dominio);
          }
          if (f.additionalData && f.additionalData.autenticazione) {
            const provider = f.tramite.toLowerCase();
            f["dispositivoTransient"] = this[provider].mode.find((d) => d.value === f.additionalData.autenticazione);
          }
        }
      });
      this.firmaSelezionata = this.firme.find((f: FirmePersona) => f.predefinita);
      if (this.firmaSelezionata && this.firmaSelezionata.tipo === "REMOTA") {
        this.expandedRows = {};
        this.expandedRows[this.firmaSelezionata.id] = true;
        this.onRowExpand(this.firmaSelezionata);
        this.configurazione = this.providersInfo?.find(
          (p) => p.descrizione === this.firmaSelezionata.additionalData?.configurazione
        );
      }
    });
  }

  /**
   * Gestisco la selezione della firma predefinita
   * E mi occupo in maniera custom dell'espansione della riga nel caso di firma remota
   * @param e è la variabile evento
   */
  public onRowSelect(e: any) {
    /* this.expandedRows = {};
    this.expandedRows[e.data.id] = true;
    this.firmaSelezionata = null;
    this.firmaSelezionata = rowData; */
    this.updatePredefinita(e.data.id);
  }

  /**
   * Aggiungi riga in tabella per nuova firma
   */
  public addFirma() {
    if (!this.firme.some((f: FirmePersona) => f.id == null)) {
      this.expandedRows = {};
      const nuovaFirma = new FirmePersona();
      this.firme = [nuovaFirma].concat(this.firme);
      // this.firme.push(nuovaFirma);
      // this.firme.reverse();
      this.dt.initRowEdit(nuovaFirma);
    }
  }

  /**
   * Questo metodo viene invocato quando viene inserito il tramite di una firma.
   * Viene quindi salvata una firma con tipo e tramite.
   * Questa viene salvata come predefinita e selezionata.
   * Se c'era un'altra firma predefinita verrà aggiornata anch'essa settandola non predefinita.
   * @param rowData
   */
  public saveFirmaPersona(rowData: FirmePersona) {
    console.log(rowData.tramite);
    this.dt.cancelRowEdit(rowData);
    const batchOperation: BatchOperation[] = [];
    const oldFirmaPredefinita: FirmePersona = this.firme.find((f) => f.predefinita === true);
    if (oldFirmaPredefinita) {
      // C'è una predefinita. Aggiungo un UPDATE alla chiamata batch
      batchOperation.push({
        id: oldFirmaPredefinita.id,
        operation: BatchOperationTypes.UPDATE,
        entityPath: BaseUrls.get(BaseUrlType.Configurazione) + "/" + ENTITIES_STRUCTURE.configurazione.firmepersona.path,
        entityBody: {
          version: oldFirmaPredefinita.version,
          predefinita: false,
        } as NextSdrEntity,
        additionalData: null,
        returnProjection: null,
      });
    }
    // Aggiungo la batch per la insert della nuova firma predefinita
    rowData.idPersona = { id: this.utenteUtilities.getUtente().idPersona.id } as Persona;
    rowData.predefinita = true;
    if (rowData.tipo === "REMOTA") {
      rowData.additionalData = { key: null };
      this.isSavedCredential = this.getIsSavedCredential(rowData);
      this.showPasswordField = this.getShowPasswordField(rowData);
    }
    batchOperation.push({
      operation: BatchOperationTypes.INSERT,
      entityPath: BaseUrls.get(BaseUrlType.Configurazione) + "/" + ENTITIES_STRUCTURE.configurazione.firmepersona.path,
      entityBody: rowData as NextSdrEntity,
    } as BatchOperation);

    // Faccio la chiamata batch
    this.subscriptions.push(
      this.firmePersonaService.batchHttpCall(batchOperation).subscribe((res: BatchOperation[]) => {
        rowData = res.find((f) => f.operation === BatchOperationTypes.INSERT).entityBody as FirmePersona;
        const a = this.firme;
        // this.firme = this.firme.filter(f => f.tramite !== rowData.tramite || f.tipo === TipiFirma.REMOTA);
        this.firme = this.firme.filter((f) => f.id !== undefined);
        this.firme = [rowData].concat(this.firme);
        // this.firme.pop();
        // this.firme.push(rowData);
        /* this.expandedRows = {};
          this.expandedRows[rowData.id] = true; */
        /* this.firmaSelezionata = null; */
        this.firmaSelezionata = rowData;
        this.expandedRows = {};
        if (rowData.tipo === "REMOTA") {
          this.expandedRows[rowData.id] = true;
        }
        if (oldFirmaPredefinita) {
          const indexOldFirmaPredefinita = this.firme.findIndex((f: FirmePersona) => f.id === oldFirmaPredefinita.id);
          this.firme[indexOldFirmaPredefinita] = res.find((f) => (f.entityBody as FirmePersona).id === oldFirmaPredefinita.id)
            .entityBody as FirmePersona;
        }
      })
    );
  }

  /**
   * Questo metodo si occupa del cambio di firma predefinita
   * @param idFirmaPredefinita
   */
  public updatePredefinita(idFirmaPredefinita: number) {
    if (idFirmaPredefinita) {
      const oldFirmaPredefinita: FirmePersona = this.firme.find((f) => f.predefinita === true);
      if (oldFirmaPredefinita.id === idFirmaPredefinita) {
        // Non devo fare alcun update
      } else {
        // Devo fare l'update batch
        const batchOperation: BatchOperation[] = [];
        // oldFirmaPredefinita.predefinita = false;
        batchOperation.push({
          id: oldFirmaPredefinita.id,
          operation: BatchOperationTypes.UPDATE,
          entityPath: BaseUrls.get(BaseUrlType.Configurazione) + "/" + ENTITIES_STRUCTURE.configurazione.firmepersona.path,
          entityBody: {
            version: oldFirmaPredefinita.version,
            predefinita: false,
          } as NextSdrEntity,
          additionalData: null,
          returnProjection: null,
        });
        const nuovaFirmaPredefinita = this.firme.find((f) => f.id === idFirmaPredefinita);
        // nuovaFirmaPredefinita.predefinita = true;
        batchOperation.push({
          id: idFirmaPredefinita,
          operation: BatchOperationTypes.UPDATE,
          entityPath: BaseUrls.get(BaseUrlType.Configurazione) + "/" + ENTITIES_STRUCTURE.configurazione.firmepersona.path,
          entityBody: {
            version: nuovaFirmaPredefinita.version,
            predefinita: true,
          } as NextSdrEntity,
          additionalData: null,
          returnProjection: null,
        });
        this.subscriptions.push(
          this.firmePersonaService.batchHttpCall(batchOperation).subscribe((res: BatchOperation[]) => {
            // Sostituisco nell'array delle firme quelle che ho appena aggiornato.
            const indexNuovaFirmaPredefinita = this.firme.findIndex((f: FirmePersona) => f.id === nuovaFirmaPredefinita.id);
            const indexOldFirmaPredefinita = this.firme.findIndex((f: FirmePersona) => f.id === oldFirmaPredefinita.id);
            this.firme[indexNuovaFirmaPredefinita] = res.find((f) => (f.entityBody as FirmePersona).id === idFirmaPredefinita)
              .entityBody as FirmePersona;
            this.firme[indexOldFirmaPredefinita] = res.find((f) => (f.entityBody as FirmePersona).id === oldFirmaPredefinita.id)
              .entityBody as FirmePersona;
            this.firmaSelezionata = this.firme[indexNuovaFirmaPredefinita];
            this.firme.forEach((f) => {
              if (f.tipo === "REMOTA") {
                if (f.additionalData && f.additionalData.dominio) {
                  f["dominioTransient"] = this.dominiAruba.find((d) => d.codice === f.additionalData.dominio);
                }
                if (f.additionalData && f.additionalData.autenticazione) {
                  const provider = f.tramite.toLowerCase();
                  f["dispositivoTransient"] = this[provider].mode.find((d) => d.value === f.additionalData.autenticazione);
                }
                this.configurazione = f.additionalData?.configurazione;
              }
            });
          })
        );
      }
    }
  }

  /**
   * Data una firma persona e il nome del campo da salvare
   * avviene l'update su quel campo
   * @param rowData
   * @param field
   */
  public updateFirma(rowData: FirmePersona) {
    // const bodyToUpdate = {
    //   version: rowData.version
    // };
    // bodyToUpdate[field] = rowData[field];

    // Svuotiamo il campo password per prevenire il caso in cui l'utente abbia scritto una password prima di cambiare modalità
    if (rowData.tramite === "INFOCERT" && rowData.additionalData.autenticazione === "AUTOMATICA") {
      rowData.password = null;
    }

    if (rowData.tramite === TramiteFirma.MEDAS) {
      if (!this.userSignSelected[rowData.id]) {
        this.messageService.add({
          severity: "warn",
          summary: "Attenzione",
          key: "firma",
          detail: "Devi selezionare prima un certificato",
        });
        return;
      }
    }

    const additionalData: AdditionalDataDefinition[] = [];
    additionalData.push(new AdditionalDataDefinition("OperationRequested", "UpdateProfiloFirma"));
    if (this.userSignSelected[rowData.id]) {
      additionalData.push(new AdditionalDataDefinition("firmaRemotaUserSignId", this.userSignSelected[rowData.id].id));
    }
    this.subscriptions.push(
      this.firmePersonaService.patchHttpCall(rowData, rowData.id, null, additionalData).subscribe(
        (res: FirmePersona) => {
          const indexFirma = this.firme.findIndex((f: FirmePersona) => f.id === rowData.id);
          this.firme[indexFirma].version = res.version;
          this.firme[indexFirma].additionalData = res.additionalData;
          this.firme[indexFirma].password = null;
          this.onRowExpand(res);
          if (this.firmaSelezionata.id === rowData.id) {
            this.firmaSelezionata.version = res.version;
          }
          this.messageService.add({ severity: "success", key: "firma", detail: "Salvataggio andato a buon fine" });
        },
        (error) => {
          console.log("post error", error);
          this.messageService.add({
            severity: "error",
            summary: "Errore",
            key: "firma",
            detail: "Salvataggio non andato a buon fine, probabilmente le credenziali inserite sono errate, contattare Babelcare",
          });
        }
      )
    );
  }

  public removePassword(rowData: FirmePersona) {
    const additionalData: AdditionalDataDefinition[] = [];
    additionalData.push(new AdditionalDataDefinition("OperationRequested", "RemovePassword"));
    if (this.userSignSelected[rowData.id]) {
      additionalData.push(new AdditionalDataDefinition("firmaRemotaUserSignId", this.userSignSelected[rowData.id].id));
    }
    this.subscriptions.push(
      this.firmePersonaService.patchHttpCall(rowData, rowData.id, null, additionalData).subscribe(
        (res: FirmePersona) => {
          const indexFirma = this.firme.findIndex((f: FirmePersona) => f.id === rowData.id);
          this.firme[indexFirma].version = res.version;
          this.firme[indexFirma].additionalData = res.additionalData;
          this.firme[indexFirma].password = null;
          this.onRowExpand(res);
          if (this.firmaSelezionata.id === rowData.id) {
            this.firmaSelezionata.version = res.version;
          }
          this.messageService.add({ severity: "success", key: "firma", detail: "Salvataggio andato a buon fine" });
        },
        (error) => {
          console.log("post error", error);
          this.messageService.add({
            severity: "error",
            summary: "Errore",
            key: "firma",
            detail: "Rimozione password non andata a buon fine, contattare Babelcare",
          });
        }
      )
    );
  }
  /**
   * Parte un timeout al termine del quale viene salvato il campo della firma specificato
   * @param rowData
   * @param field
   */
  public timeOutAndUpdateFirma(rowData: FirmePersona, field: string) {
    if (rowData.tramite && rowData.tramite !== TramiteFirma.MEDAS) {
      clearTimeout(this.savingTimeout);
      this.savingTimeout = setTimeout(() => {
        this.updateFirma(rowData);
      }, 300);
    }
  }

  public deleteFirmaPersona(event: MouseEvent, rowData: FirmePersona) {
    if (rowData.id != null) {
      event.stopPropagation();
      const batchOperation: BatchOperation[] = [];
      // Aggiungo la batch per la insert della nuova firma predefinita
      rowData.idPersona = { id: this.utenteUtilities.getUtente().idPersona.id } as Persona;
      rowData.predefinita = false;
      if (rowData.tipo === "REMOTA") {
        rowData.additionalData = { key: null };
      }
      batchOperation.push({
        id: rowData.id,
        operation: BatchOperationTypes.DELETE,
        entityPath: BaseUrls.get(BaseUrlType.Configurazione) + "/" + ENTITIES_STRUCTURE.configurazione.firmepersona.path,
        entityBody: rowData as NextSdrEntity,
      } as BatchOperation);

      // Faccio la chiamata batch
      this.subscriptions.push(
        this.firmePersonaService.batchHttpCall(batchOperation).subscribe((res: BatchOperation[]) => {
          this.firme = this.firme.filter((f) => f.id !== rowData.id);
          delete this.userSignSelected[rowData.id];
          /* this.expandedRows = {};
            this.expandedRows[rowData.id] = true; */
          /* this.firmaSelezionata = null; */
          // this.firmaSelezionata = rowData;
          // this.expandedRows = {};
          // if (rowData.tipo === "REMOTA") {
          //   this.expandedRows[rowData.id] = true;
          // }
        })
      );
    } else {
      this.firme = this.firme.filter((f) => f !== rowData);
    }
  }

  public filterDomini(event): void {
    const filtered: any[] = [];
    for (let i = 0; i < this.dominiAruba.length; i++) {
      let dom = this.dominiAruba[i];
      if (dom.nome.toLowerCase().indexOf(event.query.toLowerCase()) == 0) {
        filtered.push(dom);
      }
    }
    this.filteredDomini = filtered;
  }

  public filterTipi(event) {
    let filtered: any[] = [];
    for (let i = 0; i < this.tipi.length; i++) {
      let dom = this.tipi[i];
      if (dom.label.toLowerCase().indexOf(event.query.toLowerCase()) == 0) {
        filtered.push(dom);
      }
    }
    this.filteredTipi = filtered;
  }

  public filterModalita(event, rowData: FirmePersona) {
    let filtered: any[] = [];
    const modalitaProvider = this.getModalita(rowData);
    for (let mod of modalitaProvider) {
      if (mod.label.toLowerCase().indexOf(event.query.toLowerCase()) == 0) {
        filtered.push(mod);
      }
    }
    this.filteredModalita = filtered;
  }

  public filterDispositivo(event, rowData: FirmePersona) {
    let filtered: any[] = [];
    const provider = rowData.tramite.toLowerCase();
    for (let i = 0; i < this[provider].mode.length; i++) {
      let mod = this[provider].mode[i];
      if (mod.label.toLowerCase().indexOf(event.query.toLowerCase()) == 0) {
        filtered.push(mod);
      }
    }
    this.filteredDispositivi = filtered;
  }

  public getUserSigns(rowData: FirmePersona, event: AutoCompleteCompleteEvent) {
    if (rowData.additionalData && "hostId" in rowData.additionalData && "username" in rowData.additionalData) {
      this.subscriptions.push(
        this.configurazioneService
          .getUserSignsFirmaRemota(rowData.additionalData.username, TramiteFirma[rowData.tramite], rowData.additionalData.hostId)
          .subscribe({
            next: (res: any[]) => {
              if (res) {
                this.userSigns = res;
                if (this.userSigns.length > 0) {
                  this.userSignSelected[rowData.id] = this.userSigns[0];
                  this.showPasswordField = this.getShowPasswordField(rowData);
                }
              }
            },
            error: async (error) => {
              this.autocompletecertificato.loading = false;
              this.usernameInput.nativeElement.focus();
              console.log(event);
              console.log("post error", error);
              this.messageService.add({
                severity: "warn",
                summary: "Attenzione",
                key: "firma",
                detail: "Non ci sono certificati per il codice fiscale inserito",
              });
              // this.cdr.detectChanges();
            },
          })
      );
    } else {
      this.messageService.add({
        severity: "warn",
        summary: "Attenzione",
        key: "firma",
        detail: "Devi prima selezionare la configurazione e inserire il codice fiscale",
      });
    }
  }

  onSelectUserSign(rowData: FirmePersona) {
    this.isSavedCredential = this.getIsSavedCredential(rowData);
    this.showPasswordField = this.getShowPasswordField(rowData);
  }

  searchConfigurazioni(provider: string) {
    if (!this.filteredConfigurazioni.length && !this.providersInfo.length) {
      this.configurazioneService.getProvidersFirmaRemota().subscribe((res) => {
        this.providersInfo = res;
        this.filterConfigurazioni(provider);
      });
    } else {
      this.filterConfigurazioni(provider);
    }
  }

  filterConfigurazioni(provider: string) {
    this.filteredConfigurazioni = this.providersInfo.filter((p) => p.provider === provider).map((p) => p.descrizione);
    if (this.filteredConfigurazioni.length === 1) {
      this.configurazione = this.filteredConfigurazioni[0];
    }
  }

  public onRowExpand(firmaPersona: FirmePersona) {
    console.log("expanded");
    if (firmaPersona.tramite === TramiteFirma.MEDAS && firmaPersona.additionalData && "username" in firmaPersona.additionalData) {
      this.getUserSigns(firmaPersona, null);
    }
    this.isSavedCredential = this.getIsSavedCredential(firmaPersona);
    this.showPasswordField = this.getShowPasswordField(firmaPersona);
  }

  public getIsSavedCredential(rowData: FirmePersona): boolean {
    if (rowData.tramite && rowData.additionalData) {
      if (rowData.tramite === TramiteFirma.MEDAS) {
        const savedUserSignIdCredentials: string[] = rowData.additionalData.savedUserSignIdCredentials;
        if (this.userSignSelected[rowData.id] && savedUserSignIdCredentials) {
          const index = savedUserSignIdCredentials.findIndex((id) => id === (this.userSignSelected[rowData.id].id as string));
          return index >= 0;
        } else {
          return false;
        }
      } else {
        return rowData.additionalData.savedCredential;
      }
    } else {
      return false;
    }
  }

  public getShowPasswordField(rowData: FirmePersona) {
    let res = false;
    if (rowData.tramite && rowData.additionalData) {
      if (rowData.tramite === TramiteFirma.MEDAS) {
        if (this.userSignSelected && this.userSignSelected[rowData.id] && this.userSignSelected[rowData.id].signType) {
          res = this.userSignSelected[rowData.id].signType === "FD";
        }
      } else {
        res = rowData.additionalData.autenticazione !== "AUTOMATICA";
      }
    }
    return res;
  }

  public getModalita(rowData: any) {
    if (rowData.tipo) {
      if (rowData.tipo === "CNS") {
        let modalitaFiltrati = this.modalita;
        this.firme.forEach((f) => {
          modalitaFiltrati = modalitaFiltrati.filter((m) => m.value !== f.tramite);
        });
        return modalitaFiltrati;
      } else {
        return providers.filter((p) => this.providersInfo.some((pInfo) => pInfo.provider === p.value));
      }
    } else {
      return null;
    }
  }

  public stampa(cose: any) {
    console.log(cose);
  }

  public onSelectDispositivo(event: any, rowData: any) {
    console.log("event", event);
    rowData.dispositivoTransient = event.value; //autocompleteautenticazionefirma.value;
    rowData.additionalData.autenticazione = event.value.value; //autocompleteautenticazionefirma.value.value;
    this.stampa(rowData.additionalData.autenticazione);
  }
}

interface ProvidersInfo {
  hostId: string;
  provider: string;
  descrizione: string;
}
