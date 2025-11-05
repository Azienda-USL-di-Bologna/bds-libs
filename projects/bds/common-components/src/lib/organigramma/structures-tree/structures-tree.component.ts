import { Component, Input, ViewChild, OnInit, Output, EventEmitter, OnDestroy, input, effect } from "@angular/core";
import { TreeNode, SelectItem } from "primeng/api";
import {
  Azienda,
  Struttura,
  StrutturaUnificataService,
  UtenteStruttura,
  StoricoRelazione,
  StrutturaUnificata,
  StoricoRelazioneService,
  ENTITIES_STRUCTURE,
} from "@bds/internauta-model";
import {
  FiltersAndSorts,
  PagingConf,
  FilterDefinition,
  FILTER_TYPES,
  SortDefinition,
  SORT_MODES,
  AdditionalDataDefinition,
} from "@bds/next-sdr";
import { Observable, Subscription } from "rxjs";
import { map } from "rxjs/operators";
import { TIPO_OPERAZIONE, Abilitazione } from "@bds/common-tools";
import { JwtLoginService, UtenteUtilities } from "@bds/jwt-login";
import { DataOrganigrammaMode } from "../organigramma.utils";

@Component({
  selector: "lib-structures-tree",
  templateUrl: "./structures-tree.component.html",
  styleUrls: ["./structures-tree.component.scss"],
  standalone: false,
})
export class StructuresTreeComponent implements OnInit, OnDestroy {
  public nodes: TreeNode[] = [];
  public selectedNode: any; // metto any perch* può essere un TreeNode o un TreeNode[].
  public _azienda: Azienda;
  public _dataRiferimento: Date;
  public _strutturaSelezionata: Struttura;
  public _utenteStrutturaSelezionato: UtenteStruttura;
  public _rolesToFilter: string[];
  public filtersAndSorts: FiltersAndSorts;
  public strutturaSelezionataCombo: Struttura;
  public struttureToExpandArray: number[];
  public _searchType: string = "entrambi";
  public _selectionType: "single" | "multiple" | "checkbox" = "single";
  public _propagateSelectionDown: boolean = false;
  public _alreadyChecked: number[];
  public loading: boolean = false;
  public searchEnabled: boolean = false;
  public searchVisible: boolean = false;
  public utenteUtilities: UtenteUtilities;
  private subscriptions: { name: string; subscription: Subscription }[] = [];
  public selectedSearchType: string = "strutture";
  //private _loadUnificate: boolean;
  public _showPool: boolean = true;
  private struttureUnificate: StrutturaUnificata[];
  public searchButtons: SelectItem[] = [
    { label: "Cerca per struttura", value: "strutture", icon: "pi pi-home" },
    { label: "Cerca per utente", value: "utenti", icon: "pi pi-users" },
  ];

  public dataOrganigrammaMode = input.required<DataOrganigrammaMode>();

  @ViewChild("mytree") private mytree: any;

  @Input() filterPerAbilitazioni: Abilitazione[];

  @Input() set filterByRoles(value: string[]) {
    if (value) {
      this._rolesToFilter = value;
    }
  }

  @Input() set showPool(value: boolean) {
    this._showPool = !!value;
  }

  // setta l'azienda e carica i dati iniziali.
  // ATTENZIONE: se il caricamento dei dati dev'essere fatto in un particolare momento, anche il passaggio dell'azienda in input va fatto in quel momento
  @Input() set azienda(value: Azienda) {
    if (value) {
      this._azienda = value;
      this._utenteStrutturaSelezionato = null;
      this._strutturaSelezionata = null;
      this.loading = true;
      setTimeout(() => this.loadInitialData(), 0); // Ritardo il caricamento per prendere tutti valori Input
    }
  }

  @Input() set dataRiferimento(value: Date) {
    if (value) {
      this._dataRiferimento = value;
      this._utenteStrutturaSelezionato = null;
      this._strutturaSelezionata = null;
      this.loading = true;
      setTimeout(() => this.loadInitialData(), 0); //TODO: Questo probabilmente non va bene, analizzare se c'è il rischio di doppia chiamata
    }
  }

  get azienda(): Azienda {
    return this._azienda;
  }
  /**
   * Tipo di ricerca
   * Possibili valori: utenti, strutture, entrambi
   */
  @Input() set searchType(value: string) {
    this._searchType = value;
    // setto la ricerca di default
    if (this._searchType === "entrambi") {
      this.selectedSearchType = "strutture";
    } else {
      this.selectedSearchType = this._searchType;
    }
  }

  /**
   * Tipo di selezione
   * Possibili valori: single, multiple, checkbox
   */
  @Input() set selectionType(value: "single" | "multiple" | "checkbox") {
    this._selectionType = value;
    if (this._selectionType === "checkbox") {
      this.selectedNode = [];
    }
  }

  /**
   * In caso di tipo di selezione "checkbox" ho dei check già inseriti.
   * Il value è un number[], contiene gli id delle strutture da flaggare.
   */
  @Input() set alreadyChecked(value: any) {
    this._alreadyChecked = value;

    // Faccio un primo giro per flaggare opportunamente.
    if (this._alreadyChecked && this._alreadyChecked.length > 0) {
      this.nodes.forEach((node) => {
        this.flagger(node);
      });
    }
  }

  @Output() strutturaSelezionataEmit = new EventEmitter<Struttura>();
  @Output() utenteStrutturaSelezionatoEmit = new EventEmitter<UtenteStruttura>();

  constructor(
    private storicoRelazioneService: StoricoRelazioneService,
    private strutturaUnificataService: StrutturaUnificataService,
    private loginService: JwtLoginService
  ) {
    effect(() => {
      const dataOrganigrammaMode = this.dataOrganigrammaMode();
      if (dataOrganigrammaMode === DataOrganigrammaMode.NOW) {
        this._dataRiferimento = null;
        this.loadInitialData();
      }
    });
  }

  ngOnInit() {
    this.subscriptions.push({
      name: "loggedUser",
      subscription: this.loginService.loggedUser$.subscribe((utenteUtilities: UtenteUtilities) => {
        this.utenteUtilities = utenteUtilities;
        if (!this._rolesToFilter || this._rolesToFilter.length === 0 || utenteUtilities.isCI() || utenteUtilities.isCA()) {
          this.searchEnabled = true;
          this.searchVisible = true;
        }
      }),
    });
  }

  public strutturaSelezionataDaComboReceived(strutturaSelezionata: Struttura) {
    if (strutturaSelezionata) {
      this._strutturaSelezionata = strutturaSelezionata;
      this._utenteStrutturaSelezionato = null;
      this.activateStruttura(this._strutturaSelezionata);
      this.selectNode(this._strutturaSelezionata);
    }
  }

  public utenteStrutturaSelezionatoDaComboReceived(utenteStrutturaSelezionato: UtenteStruttura) {
    if (utenteStrutturaSelezionato) {
      this._strutturaSelezionata = utenteStrutturaSelezionato.idStruttura;
      this._utenteStrutturaSelezionato = utenteStrutturaSelezionato;
      this.activateStruttura(this._strutturaSelezionata);
      this.selectNode(this._strutturaSelezionata);
      this.utenteStrutturaSelezionatoEmit.emit(utenteStrutturaSelezionato);
    }
  }

  /**
   * Funzione chiamata alla scelta dell'azienda o della data.
   * Viene fatta la load della radice. E poi su questa viene fatto il primo expandNode
   */
  private loadInitialData() {
    if (this._azienda) {
      /* if (this._loadUnificate) {
        await this.loadStruttureUnificate().then(data => {
          // console.log("value subscribe", data);
          if (data.results) {
            this.struttureUnificate = <StrutturaUnificata[]>data.results;
            // ATTENZIONE: il settaggio dell'azienda (input del componente figlio) scatena anche il caricamento dei dati e
            // dev'essere fatto quando le struttureUnificate sono state caricate, se non si vede lo stile sui nodi mostrati all'inizio
          } else { this.struttureUnificate = []; }
          // this._azienda = this._aziendaTmp;
        });
      } */
      //this.unsubscribeAll(this.subscriptions);
      this.subscriptions.push({
        name: "strutture",
        subscription: this.loadData(true, null).subscribe((data) => {
          this.nodes = data;
          // voglio che quando mi carica l'albero la prima volta il nodo radice sia espanso
          this.nodes.forEach((element) => {
            element.expanded = true;
            this.expandNode(element).subscribe((res) => {});
          });
          this.loading = false;
        }),
      });
    }
  }

  /**
   * Funzione che effettua di fatto la load delle strutture.
   * @param loadRoot
   * @param parentId
   * @returns
   */
  private loadData(loadRoot: boolean, parentId: number): Observable<any> {
    let nodes: TreeNode[];
    this.filtersAndSorts = this.buildFiltersAndSorts(loadRoot, parentId);
    const pageConfNoLimit: PagingConf = {
      conf: {
        page: 0,
        size: 999999,
      },
      mode: "PAGE",
    };
    return this.storicoRelazioneService
      .getData(
        ENTITIES_STRUCTURE.baborg.storicorelazione.customProjections.StoricoRelazioneWithIdStrutturaFigliaCustom,
        this.filtersAndSorts,
        null,
        pageConfNoLimit
      )
      .pipe(
        map((data) => {
          if (data && data.results) {
            const strutture: Struttura[] = (data.results as StoricoRelazione[]).map((sr) => sr.idStrutturaFiglia);
            nodes = this.buildNodes(strutture, loadRoot);
            this.loading = false;
          }
          return nodes;
        })
      );
  }

  private buildFiltersAndSorts(loadRoot: boolean, parentId: number): FiltersAndSorts {
    const initialFiltersAndSorts = new FiltersAndSorts();
    if (loadRoot) {
      //initialFiltersAndSorts.addFilter(new FilterDefinition("idStrutturaPadre.id", FILTER_TYPES.not_string.equals, 999999999));
      initialFiltersAndSorts.addFilter(
        new FilterDefinition("idStrutturaFiglia.idAzienda.id", FILTER_TYPES.not_string.equals, this.azienda.id)
      );
      initialFiltersAndSorts.addSort(new SortDefinition("idStrutturaFiglia.codice", SORT_MODES.asc));
      const additionalDataFilterRootLoadingOperation: AdditionalDataDefinition = new AdditionalDataDefinition(
        "OperationRequested",
        "RootLoading"
      );
      initialFiltersAndSorts.addAdditionalData(additionalDataFilterRootLoadingOperation);
      if (this._rolesToFilter && this._rolesToFilter.length > 0) {
        let ruoloStringList: string = "";
        this._rolesToFilter.forEach((ruolo) => {
          ruoloStringList += ruolo + ";";
        });
        if (ruoloStringList.endsWith(";")) {
          ruoloStringList = ruoloStringList.substr(0, ruoloStringList.length - 1);
        }
        const additionalDataRuolo: AdditionalDataDefinition = new AdditionalDataDefinition("ruoli", ruoloStringList);
        initialFiltersAndSorts.addAdditionalData(additionalDataRuolo);
      }

      if (this.filterPerAbilitazioni && this.filterPerAbilitazioni.length > 0) {
        let abilitazioniStringList: string = "";
        this.filterPerAbilitazioni.forEach((abilitazione) => {
          abilitazioniStringList += abilitazione + ";";
        });
        if (abilitazioniStringList.endsWith(";")) {
          abilitazioniStringList = abilitazioniStringList.substr(0, abilitazioniStringList.length - 1);
        }
        const additionalDataAbilitazioni: AdditionalDataDefinition = new AdditionalDataDefinition(
          "abilitazioni",
          abilitazioniStringList
        );
        initialFiltersAndSorts.addAdditionalData(additionalDataAbilitazioni);
      }
    } else {
      initialFiltersAndSorts.addFilter(new FilterDefinition("idStrutturaPadre.id", FILTER_TYPES.not_string.equals, parentId));
      initialFiltersAndSorts.addFilter(
        new FilterDefinition("idStrutturaPadre.idAzienda.id", FILTER_TYPES.not_string.equals, this.azienda.id)
      );
      initialFiltersAndSorts.addSort(new SortDefinition("idStrutturaPadre.codice", SORT_MODES.asc));
    }

    if (!this._showPool) {
      initialFiltersAndSorts.addFilter(new FilterDefinition("idStrutturaFiglia.ufficio", FILTER_TYPES.not_string.equals, false));
      initialFiltersAndSorts.addAdditionalData(new AdditionalDataDefinition("showPool", "false"));
    }

    if (this.dataRiferimento && this.dataOrganigrammaMode() === DataOrganigrammaMode.CHOOSE_DATE) {
      const additionalData: AdditionalDataDefinition = new AdditionalDataDefinition(
        "dataRiferimento",
        this._dataRiferimento.getTime().toString()
      );
      initialFiltersAndSorts.addAdditionalData(additionalData);
    }
    // initialFiltersAndSorts.rows = NO_LIMIT;
    return initialFiltersAndSorts;
  }

  /**
   * Espande il nodo passato.
   * @param node
   * @returns
   */
  private expandNode(node: TreeNode): Observable<TreeNode[]> {
    // se non ho i figli caricati li ricarico
    // se li ricaricassi ogni volta perderei la selezione su un nodo figlio oltre a fare una chiamata inutile
    if (node && !node.children) {
      return this.loadData(false, node.data.id).pipe(
        map((data) => {
          node.children = data;
          return node.children;
        })
      );
    } else {
      // devo comunque ritornare una Promise coi dati
      return new Observable((observer) => {
        // observable execution
        observer.next(node.children);
      });
    }
  }

  /**
   * Prende in pasto delle strutture e le trasforma in nodi adatti all'albero primeng
   * @param strutture
   * @returns
   */
  private buildNodes(strutture: Struttura[], isRadice: boolean): TreeNode[] {
    const nodesToReturn: TreeNode[] = [];
    strutture.forEach((struttura) => {
      let node: TreeNode = {};
      node.label = struttura.nome + (struttura.idCasella != null ? " [" + struttura.idCasella + "]" : "");
      node.data = struttura;
      this.setStileAndIconaPiuOpportuna(node, struttura, isRadice); // In caso di ufficio setta anche una classe css
      this.setTooltipPerUnificate(node, struttura);
      node.leaf = !!struttura.fogliaCalcolata;

      if (this._alreadyChecked && this._selectionType === "checkbox") {
        // Chi mi chiama vuole prefleggare alcuni nodi
        this.flagger(node);
      }
      nodesToReturn.push(node);
    });
    return nodesToReturn;
  }

  /**
   * Setta l'icona più opportuna al nodo.
   * @param node
   * @param struttura
   * @param isRadice
   */
  private setStileAndIconaPiuOpportuna(node: TreeNode, struttura: Struttura, isRadice: boolean): void {
    // Imposto le icone di default
    node.expandedIcon = "pi pi-wallet";
    node.collapsedIcon = "pi pi-wallet";
    node.styleClass = "node-non-unificata";
    // Ora in alcuni casi le cambio. Sono if e non else if. L'ultimo in cui entra vince.
    if (isRadice) {
      node.expandedIcon = "pi pi-sitemap";
      node.collapsedIcon = "pi pi-sitemap";
    }
    if (struttura.ufficio) {
      node.expandedIcon = "pi pi-briefcase";
      node.collapsedIcon = "pi pi-briefcase";
      node.styleClass = "node-ufficio";
      /* node.expandedIcon = "fa fa-folder-open";
      node.collapsedIcon = "fa fa-folder"; */
    }
    if (struttura.fusioni && struttura.fusioni.length > 0) {
      node.expandedIcon = "pi pi-lock-open";
      node.collapsedIcon = "pi pi-lock-open";
      node.styleClass = "node-unificata";
    }
    if (struttura.idStrutturaReplicata || (struttura.struttureReplicheList && struttura.struttureReplicheList.length > 0)) {
      node.expandedIcon = "pi pi-globe";
      node.collapsedIcon = "pi pi-globe";
      node.styleClass = "node-unificata";
    }
  }

  /**
   * Setto il tooltip del nodo. In particolare mi occupo di dire se è fusione/replica
   * @param node
   * @param struttura
   */
  private setTooltipPerUnificate(node: TreeNode, struttura: Struttura) {
    node["tooltip"] = "";
    if (struttura.fusioni) {
      for (const fusione of struttura.fusioni) {
        let strutturaInFusione: Struttura;
        if (fusione.idStrutturaSorgente.id === struttura.id) {
          strutturaInFusione = fusione.idStrutturaDestinazione;
        } else {
          strutturaInFusione = fusione.idStrutturaSorgente;
        }
        if (node["tooltip"] !== "") node["tooltip"] = node["tooltip"] + "\n";
        node["tooltip"] =
          node["tooltip"] + "Fusione con " + strutturaInFusione.nome + " [" + strutturaInFusione.idAzienda.nome + "]";
      }
    }
    if (struttura.idStrutturaReplicata) {
      if (node["tooltip"] !== "") node["tooltip"] = node["tooltip"] + "\n";
      node["tooltip"] = node["tooltip"] + "Replica proveniente da " + struttura.idStrutturaReplicata.idAzienda.nome;
    }
    if (struttura.struttureReplicheList) {
      for (const replica of struttura.struttureReplicheList) {
        if (node["tooltip"] !== "") node["tooltip"] = node["tooltip"] + "\n";
        node["tooltip"] = node["tooltip"] + "Replicata in " + replica.idAzienda?.nome;
      }
    }
  }

  private flagger(node: TreeNode) {
    // console.log("Confronto il node: ", node.data.id);
    if (this._alreadyChecked.indexOf(node.data.id) > -1) {
      // console.log("trovato", node);
      this.selectedNode.push(node);
    }

    if (node.children && node.children.length > 0) {
      node.children.forEach((nodechild) => {
        this.flagger(nodechild);
      });
    }
  }

  public handleEvent(nome: string, event) {
    switch (nome) {
      case "onNodeExpand":
        this.expandNode(event.node).subscribe();
        break;
      case "onNodeSelect":
        if (this._alreadyChecked && this._selectionType === "checkbox") {
          this._alreadyChecked.push(event.node.data.id);
          // console.log("bello come il sole", this._alreadyChecked); What is this?
        } else {
          this.selectNode(event.node.data);
        }
        break;
      case "onNodeUnselect":
        if (this._alreadyChecked && this._selectionType === "checkbox") {
          const index = this._alreadyChecked.indexOf(event.node.data.id, 0);
          if (index > -1) {
            this._alreadyChecked.splice(index, 1);
          }
        }
        break;
    }
  }

  public selectNode(strutturaSelezionata: Struttura): void {
    // console.log("STRUTTURA = ", strutturaSelezionata)
    this.strutturaSelezionataEmit.emit(strutturaSelezionata);
  }

  public activateStruttura(strutturaSelezionata: Struttura) {
    if (strutturaSelezionata) {
      console.log("Struttura seleziona e': ", strutturaSelezionata);
      // ci dobbiamo trovare tutte le strutture antenate di quella trovata nella ricerca per poterle espandere
      // usiamo una funione custom che ci restituisce gli id delle strutture antenate
      this.storicoRelazioneService
        .getStruttureAntenateInStoricoRelazione(
          strutturaSelezionata.id,
          this.dataOrganigrammaMode() === DataOrganigrammaMode.CHOOSE_DATE ? this._dataRiferimento : null
        )
        .then((data) => {
          this.struttureToExpandArray = data;
          if (this.struttureToExpandArray.length > 0)
            // selezioniamo il nodo trovato dalla ricerca
            this.selectNodeAfterSearch(0, this.nodes);
        })
        .catch((error) => {
          console.log("ERRORE", error);
        });
    }
  }

  /**
   * Questa funzione si occupa di settare uno specifico stile e uno specifico tooltip per le strutture unificate
   * @param struttura
   * @param node
   * @returns
   */
  private NOT_USEDsetNodeStyleUnificate(struttura: any, node: any): any {
    if (!this.struttureUnificate) {
      return node;
    }
    if (struttura.fk_idStrutturaReplicata && struttura.fk_idStrutturaReplicata.id) {
      // è una replica (nell'azienda destinazione)
      // devo trovare la sua sorgente
      const unificataReplica: StrutturaUnificata = this.struttureUnificate.find(
        (unificata) =>
          unificata.tipoOperazione === TIPO_OPERAZIONE.replica &&
          unificata.idStrutturaSorgente.id === struttura.fk_idStrutturaReplicata.id &&
          unificata.idStrutturaDestinazione.id === struttura.fk_idStrutturaPadre.id
      );
      if (unificataReplica) {
        node["tooltip"] = "REPLICA da " + unificataReplica.idStrutturaSorgente.idAzienda.descrizione.toUpperCase();
      } else {
        // questa struttura ha l'idStrutturaRepicata, ma non abbiamo trovato una corrispondente riga nella tabella delle strutture unificate.
        // diamo per scontato che è il figlio di una struttura replicata
        node["tooltip"] = "struttura figlia di struttura REPLICA";
      }
      node.styleClass = "node-unificata";
    } else {
      // Controllo se sono una struttura sorgente di una replica. Oppure se sono una fusione.

      const unificataTrovata: StrutturaUnificata[] = this.struttureUnificate.filter(
        (unificata) =>
          (unificata.tipoOperazione === TIPO_OPERAZIONE.fusione &&
            (unificata.idStrutturaDestinazione.id === struttura.id || unificata.idStrutturaSorgente.id === struttura.id)) ||
          (unificata.tipoOperazione === TIPO_OPERAZIONE.replica && unificata.idStrutturaSorgente.id === struttura.id)
      );
      if (unificataTrovata.length > 0) {
        node["tooltip"] = "";

        const aziendeReplicate = unificataTrovata.filter((obj) => obj.tipoOperazione === TIPO_OPERAZIONE.replica);
        const aziendeFusione = unificataTrovata.filter((obj) => obj.tipoOperazione === TIPO_OPERAZIONE.fusione);

        if (aziendeFusione.length > 0) {
          // è una fusione
          aziendeFusione.forEach((elem) => {
            if (elem.idStrutturaDestinazione.id === struttura.id) {
              // è destinazione di una fusione
              node["tooltip"] +=
                "FUSIONE con " +
                elem.idStrutturaSorgente.nome.toUpperCase() +
                " (" +
                elem.idStrutturaSorgente.idAzienda.descrizione.toUpperCase() +
                ")";
            } else if (elem.idStrutturaSorgente.id === struttura.id) {
              // è sorgente di una fuisone
              node["tooltip"] +=
                "FUSIONE con " +
                elem.idStrutturaDestinazione.nome.toUpperCase() +
                " (" +
                elem.idStrutturaDestinazione.idAzienda.descrizione.toUpperCase() +
                ")";
            }
          });
        }

        if (aziendeReplicate.length > 0) {
          // è sorgente di una replica
          const descrizioneIdAziende = aziendeReplicate.map((arr) => arr.idStrutturaDestinazione.idAzienda.descrizione);

          node["tooltip"] += "REPLICATA in ";

          node["tooltip"] = node["tooltip"] + descrizioneIdAziende.join(", ");
        }
        node.styleClass = "node-unificata";
      } else {
        // Ci vuole anche l'else, se no vengono presi anche tutti i figli
        // non è ne fusione ne replica
        node.styleClass = "node-non-unificata";
      }
    }
    return node;
  }

  private selectNodeAfterSearch(struttureToExpandArrayIndex: number, nodeToSearch: TreeNode[]) {
    const strutturaToExpand: number = this.struttureToExpandArray[struttureToExpandArrayIndex];
    const nodeToSelect: TreeNode = nodeToSearch.find((x) => x.data.id === strutturaToExpand);
    // dobbiamo espandere tutti i nodi antenati del nodo che stiamo cercando
    // espandiamo anche il nodo stesso se non è una foglia
    if (!nodeToSelect.data.fogliaCalcolata) {
      nodeToSelect.expanded = true;
      this.subscriptions.push({
        name: "strutture-expand",
        subscription: this.expandNode(nodeToSelect).subscribe((childrens) => {
          if (this.struttureToExpandArray.length - 1 > struttureToExpandArrayIndex) {
            this.selectNodeAfterSearch(struttureToExpandArrayIndex + 1, childrens);
          }
        }),
      });
    }
    if (struttureToExpandArrayIndex === this.struttureToExpandArray.length - 1) {
      // siamo sul nodo che stiamo cercando
      // quindi lo selezioniamo e scrolliamo a quell'elemento nell'albero
      if (this._selectionType === "checkbox") {
        this._alreadyChecked.push(nodeToSelect.data.id);
        this.flagger(nodeToSelect);
      } else {
        this.selectedNode = nodeToSelect;
      }
      this.scrollToSelectedNode();
    }
  }

  private scrollToSelectedNode() {
    // devo mettere un timeout altrimenti il nodo non ha ancora la classe "ui-treenode-content-selected" impostata.
    // basta un timeout di 0, perchè serve solo a far si che venga schedulato in avanti dall'event looper
    setTimeout(() => {
      const selNodeElm: any[] = this.mytree.el.nativeElement.getElementsByClassName(
        "p-treenode-content p-treenode-selectable p-highlight"
      );
      if (selNodeElm[0]) {
        selNodeElm[0].scrollIntoView();
      }
    }, 0);
  }

  ngOnDestroy() {
    if (this.subscriptions && this.subscriptions.length > 0) {
      this.subscriptions.forEach((element) => {
        element.subscription.unsubscribe();
      });
      this.subscriptions = [];
    }
  }
}
