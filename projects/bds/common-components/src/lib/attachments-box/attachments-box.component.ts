import {
  ChangeDetectorRef,
  Component,
  computed,
  effect,
  HostListener,
  inject,
  input,
  OnDestroy,
  OnInit,
  output,
  signal,
  ViewChild,
  WritableSignal,
} from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { UtilityFunctions } from "@bds/common-tools";
import {
  Allegato,
  BaseUrls,
  BaseUrlType,
  ENTITIES_STRUCTURE,
  SupportedFile,
  SupportedFileService,
  TipoAllegato,
  TipoDettaglioAllegato,
  VisibilitaAllegato,
} from "@bds/internauta-model";
import {
  AdditionalDataDefinition,
  FilterDefinition,
  FiltersAndSorts,
  FILTER_TYPES,
  SortDefinition,
  SORT_MODES,
  BatchOperationTypes,
  BatchOperation,
  PAGE_CONF_NO_LIMIT,
  PagingMode,
  INTEGER_NULL_VALUE_FOR_FILTER,
} from "@bds/next-sdr";
import { ConfirmationService, LazyLoadEvent, MenuItem, MessageService, TreeTableNode } from "primeng/api";
import { combineLatest, map, of, Subject, Subscription, takeUntil } from "rxjs";
import { Attachment, StatoFirmaUtente } from "./attachment";
import { AttachmentsBoxConfig } from "./attachments-box-config";
import { AttachmentsBoxService } from "./attachments.service";
import { JwtLoginService, UtenteUtilities } from "@bds/jwt-login";
import { CommonModule, DatePipe } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { TreeTable, TreeTableHeaderCheckboxToggleEvent, TreeTableModule, TTHeaderCheckbox } from "primeng/treetable";
import { MenuModule } from "primeng/menu";
import { TooltipModule } from "primeng/tooltip";
import { DialogModule } from "primeng/dialog";
import { PopupFirmaInternautaComponent } from "../popup-firma-internauta/popup-firma-internauta.component";
import { FileProgressEvent, FileUpload, FileUploadModule } from "primeng/fileupload";
import { InputIconModule } from "primeng/inputicon";
import { IconFieldModule } from "primeng/iconfield";
import { InputTextModule } from "primeng/inputtext";
import { TableLazyLoadEvent } from "primeng/table";
import { buildLazyEventFiltersAndSorts, buildPagingConf } from "@bds/primeng-plugin";
import { HttpEvent, HttpEventType } from "@angular/common/http";
import { ButtonModule } from "primeng/button";
import { TieredMenu, TieredMenuModule } from "primeng/tieredmenu";
import { Popover, PopoverModule } from "primeng/popover";
import { Message, MessageModule } from "primeng/message";

@Component({
  selector: "attachments-box",
  templateUrl: "./attachments-box.component.html",
  styleUrls: ["./attachments-box.component.scss"],
  imports: [
    CommonModule,
    FormsModule,
    TreeTableModule,
    MenuModule,
    TieredMenuModule,
    TooltipModule,
    DialogModule,
    PopupFirmaInternautaComponent,
    FileUploadModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    ButtonModule,
    PopoverModule,
    MessageModule,
    Message,
  ],
  providers: [AttachmentsBoxService, MessageService, DatePipe],
})
export class AttachmentsBoxComponent implements OnDestroy, OnInit {
  // services
  private attachmentsBoxService = inject(AttachmentsBoxService);
  private supportedFileService = inject(SupportedFileService);
  private messageService = inject(MessageService);
  private loginService = inject(JwtLoginService);
  private datepipe = inject(DatePipe);
  private cdr = inject(ChangeDetectorRef);
  //private confirmationService = inject(ConfirmationService);

  @ViewChild("tt") public tt: TreeTable;
  @ViewChild("treeTableHeaderCheckbox") public treeTableHeaderCheckbox: TTHeaderCheckbox;
  @ViewChild("chooseVisibilityPopup") chooseVisibilityPopup!: Popover;
  @ViewChild("fileUploaderAttachments") fileUploaderAttachments!: FileUpload;
  @ViewChild("functionsMenu") functionsMenu!: TieredMenu;

  private readonly INITIAL_ROWS_PER_PAGE = 10;

  public isSmallHeight = signal(false);

  // inputs
  public idDoc = input.required<number>();
  public idAzienda = input.required<number>();
  public idVersamento = input<number>();
  public config = input.required<AttachmentsBoxConfig>();
  public infoDoc = input<any>();
  public idAttachmentVersionChanged = input<number>(null);

  // signals
  public attachmentNodes: WritableSignal<TreeTableNode[]> = signal([]);
  public loading = signal(false);
  public selectedAttachment: WritableSignal<TreeTableNode | null> = signal(null);
  public selectedNodes: WritableSignal<TreeTableNode[]> = signal([]);
  public mostraPopUpFirma = signal(false);
  public nomeAllegatoDaFirmare = signal("");
  public idAllegatoDaFirmare = signal<number[]>([]);
  public idAttorePerFirmare = signal<number | undefined>(undefined);
  public esitoVerificaFirmaHtml = signal("");
  public mostraPopUpCoccarda = false;
  public utenteConnesso = signal<UtenteUtilities>(null);
  public mostraRenameDialog = signal(false);
  public attachmentToRename = signal<Attachment | null>(null);
  public newAttachmentName = signal("");
  public nameError = signal("");
  private readonly utente = toSignal(this.loginService.loggedUser$);
  public totalRecords = signal(null);
  public rowsPerPage = signal(this.INITIAL_ROWS_PER_PAGE); // Numero di righe per pagina, può essere dinamico in futuro
  public allegatiDaFirmare = signal<Attachment[]>([]);

  public allRowsAreSelected = signal(false);
  public allRowsWasSelected: boolean = false;

  // TODO: Vorrei che fosse computed, ma non riesco a farlo funzionare
  public rowCountSelected = signal(0);

  // Subject per gestire la cancellazione delle chiamate HTTP
  // Quando arriva una nuova chiamata loadData, quella precedente viene cancellata
  // dando priorità alla chiamata più recente (race condition con priorità)
  // Questo previene anche memory leaks grazie alla combinazione con destroy$
  private cancelLoad$ = new Subject<void>();

  // computed properties
  public usaFirmaInternauta = computed(() => {
    return JSON.parse(
      this.utenteConnesso()
        ?.getUtente()
        .aziendeAttive.filter((a) => a.id === this.idAzienda()).length > 0 &&
        this.utenteConnesso()
          ?.getUtente()
          .aziendeAttive.filter((a) => a.id === this.idAzienda())[0].parametriAzienda.usaFirmoneInternauta
    );
  });

  public hasSignableSelected = computed(() =>
    this.selectedNodes().some((n) => (n.data as Attachment).statoFirmaUtente !== StatoFirmaUtente.FIRMATO)
  );

  public hasDeletableSelected = computed(() => this.selectedNodes().some((n) => (n.data as Attachment).eliminabile));

  // Output per comunicare l'allegato selezionato all'esterno
  public attachmentSelected = output<{ attachment: Attachment; detailType: TipoDettaglioAllegato } | null>();

  // Altre proprietà
  public idPersonaLoggedUser: number;

  private supportedFiles: SupportedFile[] = []; // Potrebbe diventare un signal se cambiano dinamicamente
  private projection = "";
  public readonly enumTipoDettaglioAllegato = TipoDettaglioAllegato;
  public readonly enumVisibilitaAllegato = VisibilitaAllegato;
  private draggedNode: TreeTableNode | null = null;
  private dropIndicator: HTMLElement | null = null;
  private iconTypes = [
    {
      type: "image",
      extensions: ["jpg", "jpeg", "png", "svg", "gif", "bmp", "tiff", "avif", "webp"],
      icon: "pi pi-image bds-icon-btn",
    },
    { type: "application/pdf", extensions: ["pdf"], icon: "pi pi-file-pdf bds-icon-btn" },
  ];
  // Array per gestire le subscriptions - ora usato insieme a takeUntil per double protection
  // Questo array mantiene le subscriptions per compatibilità ma takeUntil fornisce la protezione principale
  private subscriptions: Subscription[] = [];
  private firstLoad = true; // Per gestire il primo caricamento
  private storedLazyLoadEvent: LazyLoadEvent | TableLazyLoadEvent;
  private readonly pageConfFirstLoad = {
    conf: { page: 0, size: this.INITIAL_ROWS_PER_PAGE },
    mode: "PAGE" as PagingMode,
  };
  private destroy$ = new Subject<void>();
  selectedNode!: TreeTableNode;
  //public selectedNodes: TreeTableNode[] = [];
  //public lastSelected: TreeTableNode | null = null;
  public functionsMenuItems;

  constructor() {
    // Caricamento dati iniziali e reattività ai cambiamenti degli input
    this.supportedFileService
      .getData(null, null, null, PAGE_CONF_NO_LIMIT)
      .subscribe((res) => (this.supportedFiles = res.results));

    // Gestione utente loggato
    effect(() => {
      const loggedUser = this.utente();
      if (loggedUser) {
        this.utenteConnesso.set(loggedUser);
        this.idPersonaLoggedUser = loggedUser.getUtente().idPersona.id;
      }
    });

    // Effetto per ricaricare gli allegati quando idDoc o idVersamento cambiano
    effect(() => {
      const docId = this.idDoc();
      const versamentoId = this.idVersamento();

      if (docId) {
        this.projection = versamentoId
          ? "CustomAllegatoWithVersamentoAllegatoWithFirmatariAllegatoListAndDocWithAttoriList"
          : "CustomAllegatoWithFirmatariAllegatoListAndDocWithAttori";

        this.resetAndLoadData();
      }
    });

    // NB: Questo effetto non serve più perché attualmente il backend fa in modo che il version non cambi quando c'è
    // la conversione di un file. Detto questo il codice lo lasciamo perché potrebbe essere che in futuro cambiamo idea
    // Effetto per ricarica il version di un allegato quando viene cambiato
    // effect(() => {
    //   const idAllegato = this.idAttachmentVersionChanged();
    //   if (idAllegato) {
    //     const nodeToUpdate = this.getTreeTableNodeById(idAllegato, this.attachmentNodes());
    //     if (nodeToUpdate) {
    //       this.attachmentsBoxService
    //         .getByIdHttpCall(idAllegato)
    //         .pipe(
    //           //map((a) => this.setCustomProperties([a])[0]),
    //           takeUntil(this.destroy$)
    //         )
    //         .subscribe((updatedAttachment) => {
    //           nodeToUpdate.data.version = updatedAttachment.version;
    //           //this.cdr.detectChanges();
    //         });
    //     }
    //   }
    // });
  }

  ngOnInit(): void {
    this.checkHeight();
  }

  @HostListener("window:resize", ["$event"])
  onResize(event: any) {
    this.checkHeight();
  }

  private checkHeight() {
    this.isSmallHeight.set(window.innerHeight < 740);
  }

  private resetAndLoadData(): void {
    this.reset();
    this.loadData();
  }

  public reset(): void {
    this.firstLoad = true;
    this.attachmentNodes.set([]);
    this.selectedAttachment.set(null);
    this.totalRecords.set(0);
    if (this.storedLazyLoadEvent) {
      this.pageConfFirstLoad.conf.size = this.storedLazyLoadEvent.rows ?? this.INITIAL_ROWS_PER_PAGE;
      this.storedLazyLoadEvent.first = 0;
      /* this.storedLazyLoadEvent.globalFilter = null;
      this.storedLazyLoadEvent.filters.global.value = null; */
    }
    //this.tt.reset();
  }

  public filterGlobal(event: Event): void {
    this.reset();
    this.tt.filterGlobal((event.target as any).value, "contains");
  }

  /**
   * Triggerato dall'utente quando espande un nodo, carico i nodi figli
   * @param attachment
   */
  public onNodeExpand(attachment: TreeTableNode): void {
    if (attachment.children.length === 0) {
      this.loadData(attachment.children, attachment);
    }
  }

  public onLazyLoad(event: LazyLoadEvent | TableLazyLoadEvent): void {
    console.log("onLazyLoad called", event);
    this.storedLazyLoadEvent = event;
    this.rowsPerPage.set(event.rows ?? this.INITIAL_ROWS_PER_PAGE);
    this.clearSelection();
    this.loadData();
  }

  /**
   * La load data degli allegati. Trasforma gli allegati in TreeTableNode e li mette
   * dentro il parametro attachmentsToPopulate
   * NB: Ricordino: 999999999 significa che non ha padre, viene visto come IS NULL dal framework backend
   * @param attachmentsToPopulate
   * @param idAllegatoPadre
   */
  private loadData(
    attachmentsToPopulate?: TreeTableNode[],
    nodeParent?: TreeTableNode /* idAllegatoPadre: number = 999999999, nodeParentKey?: string */
  ): void {
    // Race condition con priorità alla chiamata più recente
    // Annulla eventuali chiamate precedenti e dai priorità a questa nuova chiamata
    this.cancelLoad$.next(); // Annulla chiamate precedenti

    this.loading.set(true);

    if (!nodeParent) {
      this.attachmentNodes.set([]); // Resetto i nodi se sto caricando il primo livello
    }

    const filters: FiltersAndSorts = this.buildFilters(nodeParent ? +nodeParent.key : INTEGER_NULL_VALUE_FOR_FILTER);
    const lazyFiltersAndSorts: FiltersAndSorts = buildLazyEventFiltersAndSorts(this.storedLazyLoadEvent, [], this.datepipe);

    const pageConf = !nodeParent
      ? this.firstLoad
        ? this.pageConfFirstLoad
        : buildPagingConf(this.storedLazyLoadEvent as LazyLoadEvent)
      : PAGE_CONF_NO_LIMIT;

    // Race condition con priorità - usa takeUntil con cancelLoad$ per permettere cancellazione
    const subscription = this.attachmentsBoxService
      .getData(this.projection, filters, lazyFiltersAndSorts, pageConf)
      .pipe(takeUntil(this.cancelLoad$), takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          if (res) {
            if (this.firstLoad) {
              this.firstLoad = false;
              this.totalRecords.set(res.page.totalElements);
              console.log("setto totalElements", this.totalRecords());
            }
            const allegati = this.setCustomProperties(res.results);
            const newNodes = this.buildTreeTableNodes(allegati, nodeParent);

            if (!attachmentsToPopulate) {
              attachmentsToPopulate = this.attachmentNodes();
            }
            attachmentsToPopulate.push(...newNodes);
            this.attachmentNodes.set([...this.attachmentNodes()]);
            console.log("this.attachmentNodes", this.attachmentNodes());
          }

          console.log("spengo il loading");
          this.loading.set(false);
        },
        error: (err) => {
          // Gestione errore migliorata - non resettare loading se è stato cancellato
          if (err.name !== "AbortError") {
            // Non è un errore di cancellazione
            console.error("Errore nel caricamento degli allegati", err);
            this.loading.set(false);
          }
        },
      });

    // Aggiungiamo comunque la subscription all'array per compatibilità
    this.subscriptions.push(subscription);
  }

  private buildFilters(idAllegatoPadre: number): FiltersAndSorts {
    const filtersAndSorts = new FiltersAndSorts();
    filtersAndSorts.addFilter(new FilterDefinition("idDoc.id", FILTER_TYPES.not_string.equals, this.idDoc()));
    filtersAndSorts.addFilter(new FilterDefinition("idAllegatoPadre.id", FILTER_TYPES.not_string.equals, idAllegatoPadre));
    filtersAndSorts.addSort(new SortDefinition("ordinale", SORT_MODES.asc));
    filtersAndSorts.addSort(new SortDefinition("nome", SORT_MODES.asc));
    if (this.idVersamento()) {
      filtersAndSorts.addAdditionalData(new AdditionalDataDefinition("idVersamento", this.idVersamento()!.toString()));
    }
    return filtersAndSorts;
  }

  public clearSelection(): void {
    this.tt.toggleNodesWithCheckbox(null, false);
  }

  public onSelectionChange(nodes: TreeTableNode | TreeTableNode[]): void {
    console.log("onSelectionChange", nodes);
    if (Array.isArray(nodes)) {
      this.selectedNodes.set(nodes);
      this.rowCountSelected.set(nodes.length);
    } else {
      this.selectedNodes.set(nodes ? [nodes] : []);
      this.rowCountSelected.set(nodes ? 1 : 0);
    }
  }

  public onHeaderCheckboxToggle(event: TreeTableHeaderCheckboxToggleEvent) {
    console.log("onHeaderCheckboxToggle", event);
  }

  /**
   * Funzione chiamata dalla table quando un nodo viene selezionato
   * @param event
   */
  public onNodeSelect(event: any): void {
    console.log("onRowSelect", event);
    const attachmentSelected = event.node.data as Attachment;
    this.selectedAttachment.set(event.node);

    this.attachmentSelected.emit({
      attachment: attachmentSelected,
      detailType: attachmentSelected.showPreviewWithOrginal ? TipoDettaglioAllegato.ORIGINALE : TipoDettaglioAllegato.CONVERTITO,
    });
    if (attachmentSelected.tipo === TipoAllegato.STAMPA_UNICA) {
      this.settaVisualizzazioneStampaUnica(attachmentSelected);
    }
  }

  public onNodeUnselect(event: any): void {
    console.log("onRowUnselect", event);
    const node = event.node;
    if (node.key === this.selectedAttachment()?.key) {
      this.selectedAttachment.set(null);
      this.attachmentSelected.emit(null);
    }
  }

  public onRowClick(event: Event, rowNode: TreeTableNode): void {
    if (this.config().selectionMode === "checkbox") {
      const target = event.target as HTMLElement;

      const clickSuCheckbox = target.classList?.length > 0 && target.classList.contains("p-checkbox-input");
      const clickSuIcon =
        target.classList?.length > 0 && (target.classList.contains("p-icon") || target.classList.contains("pi"));

      if (!clickSuCheckbox && !clickSuIcon) {
        this.clearSelection();
        this.tt.toggleNodeWithCheckbox({
          originalEvent: event,
          rowNode: rowNode,
        });
      }
    }
  }

  /**
   * Setto lo stato della firma per l'utente corrente sull'allegato, così da mostrare in interfaccia
   * l'icona del giusto colore e col giusto comportamento.
   * @param allegato
   */
  public setStatoFirmaPerUtente(allegato: Attachment): void {
    if (allegato.firmatariAllegatoList?.length > 0) {
      allegato.firmatariAllegatoList.forEach((firmatarioAllegato) => {
        if (firmatarioAllegato.idAttore.fk_idPersona.id === this.idPersonaLoggedUser) {
          if (firmatarioAllegato.firmato) {
            allegato.statoFirmaUtente = StatoFirmaUtente.FIRMATO;
          } else {
            if (!allegato.idDoc.dataRegistrazione) {
              allegato.statoFirmaUtente = StatoFirmaUtente.DA_FIRMARE;
            }
          }
        }
      });
    }
    if (allegato.statoFirmaUtente !== StatoFirmaUtente.FIRMATO) {
      allegato.idDoc.attoriList.forEach((a) => {
        if (a.fk_idPersona.id == this.idPersonaLoggedUser && a.sullaScrivania && !allegato.idDoc.dataRegistrazione) {
          allegato.statoFirmaUtente = StatoFirmaUtente.DA_FIRMARE;
        }
      });
    }
  }

  /**
   * Trasformo gli Allegati in Attachments che sono Allegati con qualche proprietà in più
   * @param allegati
   * @returns
   */
  private setCustomProperties(allegati: Allegato[]): Attachment[] {
    const attachments: Attachment[] = allegati as Attachment[];
    attachments.forEach((allegato: Attachment) => {
      Object.setPrototypeOf(allegato, Attachment.prototype);

      const docSullaScrivania = allegato.idDoc.attoriList.some(
        (a) => a.fk_idPersona.id === this.idPersonaLoggedUser && a.sullaScrivania
      );

      const docRegistrato = !!allegato.idDoc.dataRegistrazione;

      const downloadOptions: MenuItem[] = [];
      if (allegato.dettagli != null) {
        downloadOptions.push({
          label: "File originale",
          icon: this.getIconFromAllegato(allegato),
          command: () => this.download(allegato, TipoDettaglioAllegato.ORIGINALE),
        });
      }
      if (allegato.dettagli == null) {
        downloadOptions.push({
          label: "File non scaricabile",
          icon: "pi pi-exclamation-circle",
          command: () => null,
        });
        allegato.showPreviewWithOrginal = false;
      } else if (
        // Il file non è previsto essere visualizzabile nella sua versione originale, deve quindi essere possibile scaricare la versione convertita
        this.supportedFiles.some(
          (sf) => sf.mimeType === allegato.dettagli.originale.mimeType && !sf.anteprimaOriginale && sf.convertibilePdf === true
        )
      ) {
        downloadOptions.push({
          label: "File convertito in Pdf",
          icon: this.getIconFromAllegato(allegato),
          command: () => this.download(allegato, TipoDettaglioAllegato.CONVERTITO),
        });
        allegato.showPreviewWithOrginal = false;
      } else if (
        this.supportedFiles.some(
          (sf) => sf.mimeType === allegato.dettagli.originale.mimeType && !sf.anteprimaOriginale && sf.convertibilePdf !== true
        )
      ) {
        allegato.showPreviewWithOrginal = false;
      } else {
        allegato.showPreviewWithOrginal = true;
      }
      if (allegato.dettagli != null && allegato.dettagli.originaleFirmato != null) {
        allegato.showCoccarda = true;
        downloadOptions.push({
          label: "File originale firmato",
          icon: this.getIconFromAllegato(allegato),
          command: () => this.download(allegato, TipoDettaglioAllegato.ORIGINALE_FIRMATO),
        });
      }
      if (allegato.dettagli != null && allegato.dettagli.originaleFirmatoP7m != null) {
        allegato.showCoccarda = true;

        downloadOptions.push({
          label: "File originale firmato in P7m",
          icon: this.getIconFromAllegato(allegato),
          command: () => this.download(allegato, TipoDettaglioAllegato.ORIGINALE_FIRMATO_P7M),
        });
      }
      if (allegato.dettagli != null && allegato.dettagli.convertitoFirmato != null) {
        allegato.showCoccarda = true;

        downloadOptions.push({
          label: "File convertito firmato",
          icon: this.getIconFromAllegato(allegato),
          command: () => this.download(allegato, TipoDettaglioAllegato.CONVERTITO_FIRMATO),
        });
      }
      if (allegato.dettagli != null && allegato.dettagli.convertitoFirmatoP7m != null) {
        allegato.showCoccarda = true;

        downloadOptions.push({
          label: "File convertito firmato in P7m",
          icon: this.getIconFromAllegato(allegato),
          command: () => this.download(allegato, TipoDettaglioAllegato.CONVERTITO_FIRMATO_P7M),
        });
      }
      if (allegato.tipo === "ALLEGATO" && allegato.sottotipo === "LEGGE190") {
        if (this.infoDoc().registrazioneVisualizzazione === "") {
          allegato.nome = "PROP" + this.infoDoc().propostaVisualizzazione + "_LEGGE_190";
        } else {
          allegato.nome = this.infoDoc().registrazioneVisualizzazione.replace("/", "_") + "_LEGGE_190";
        }
      }
      allegato.downloadOptions = downloadOptions;
      if (
        allegato.tipo === "ALLEGATO" &&
        (allegato.dettagli?.originale?.estensione === "pdf" || allegato.dettagli?.originale?.estensione === "p7m")
      ) {
        this.attachmentsBoxService
          .isAllegatoFirmato(allegato.dettagli.originale?.idRepository)
          .pipe(takeUntil(this.destroy$))
          .subscribe((res: any) => {
            if (res.status !== 204) {
              allegato.showCoccarda = true;
            }
          });
      }
      if (allegato.versamentoAllegato && allegato.versamentoAllegato.descrizioneErrore) {
        allegato.erroreVersamentoVisualizzazione = allegato.versamentoAllegato.descrizioneErrore;
      }
      if (allegato.tipo === "ALLEGATO") {
        this.setStatoFirmaPerUtente(allegato);
      }
      allegato.infoFirmatari = this.idPersonaLoggedUser;
      allegato.eliminabile =
        allegato.tipo === TipoAllegato.ALLEGATO &&
        docSullaScrivania &&
        !docRegistrato &&
        allegato["fk_idAllegatoPadre"]?.id == null &&
        allegato.idAllegatoPadre == null;
    });
    return attachments;
  }

  private getIconFromAllegato(allegato): string {
    let iconType;

    if (allegato.dettagli && allegato.dettagli.originale) {
      iconType = this.iconTypes.find(
        (i) =>
          allegato.dettagli.originale.mimeType.includes(i.type) ||
          i.extensions.find((e) => e === allegato.dettagli.originale.estensione)
      );
    }
    return iconType?.icon || "pi pi-file bds-icon-btn";
  }

  /**
   * Ciclando gli allegati creo un array di Nodes che li rappresentano
   * @param allegati
   * @returns
   */
  private buildTreeTableNodes(allegati: Attachment[], nodeParent?: TreeTableNode): TreeTableNode[] {
    const nodes: TreeTableNode[] = [];
    allegati.forEach((a) => {
      nodes.push({
        label: a.nome,
        data: a,
        //icon?: string;
        //expandedIcon: any,
        //collapsedIcon?: any;
        children: a.estraibile ? [] : null,
        leaf: !a.estraibile,
        expanded: false,
        //type?: string;
        //parent?: TreeTableNode<T>;
        //partialSelected?: boolean;
        //styleClass?: string;
        ...(this.config().selectionMode === "checkbox" && { checked: false }),
        // checked: nodeParent
        //   ? nodeParent.checked
        //   : this.allRowsWasSelected
        //   ? !this.rowsNotSelectedWhenAlmostAllRowsAreSelected.includes(a.id)
        //   : false,
        draggable: false,
        droppable: false,
        selectable: true,
        key: a.id.toString(),
      });
    });
    return nodes;
  }

  public massiveDownload(): void {
    this.infoDoc;
    this.attachmentsBoxService
      .downloadSelectedAttachments(
        this.selectedNodes().map((n) => n.data.id),
        this.idDoc()
      )
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (file) => {
          UtilityFunctions.downLoadFile(
            file,
            "application/zip",
            (this.infoDoc().registrazioneVisualizzazione
              ? this.infoDoc().registrazioneVisualizzazione
              : this.infoDoc().propostaVisualizzazione) +
              "_allegati" +
              "." +
              "zip",
            false
          );
        },
        error: () => {},
      });
  }

  /**
   * Chiede l'allegato al backend e lo fa scaricare o lo mostra nella preview
   * @param allegato
   * @param tipoDettaglioRichiesto
   */
  public download(allegato: Attachment, tipoDettaglioRichiesto: TipoDettaglioAllegato, preview: boolean = false): void {
    this.attachmentsBoxService
      .downloadAttachment(allegato, tipoDettaglioRichiesto)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (file) => {
          let estensione;
          if (tipoDettaglioRichiesto === "CONVERTITO") {
            estensione = "pdf";
          } else {
            estensione = allegato.dettagli.originale.estensione;
          }
          UtilityFunctions.downLoadFile(
            file,
            allegato.dettagli.originale.mimeType,
            allegato.dettagli.originale.nome + "." + estensione,
            false
          );
        },
        error: () => {},
      });
  }

  public massiveDelete(): void {
    const selectedAttachments = this.selectedNodes()
      .map((n) => n.data as Attachment)
      .filter((a) => a.eliminabile);
    if (selectedAttachments.length === 0) return;

    // const selectedIds = selectedAttachments.map((a) => a.id);
    // const toDelete = selectedAttachments.filter(
    //   (a) => !a["fk_idAllegatoPadre"] || !selectedIds.includes(a["fk_idAllegatoPadre"].id)
    // );

    const batchOperations: BatchOperation[] = selectedAttachments.map((att) => ({
      id: att.id,
      operation: BatchOperationTypes.DELETE,
      entityPath: BaseUrls.get(BaseUrlType.Scripta) + "/" + ENTITIES_STRUCTURE.scripta.allegato.path,
      entityBody: null,
      additionalData: null,
      returnProjection: null,
    }));

    this.attachmentsBoxService
      .batchHttpCall(batchOperations)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.messageService.add({
            severity: "success",
            summary: "Allegati",
            detail: "Allegati eliminati con successo",
          });
          this.clearSelection();
          this.attachmentNodes.set([]);
          this.resetAndLoadData();
        },
        error: (err) => {
          this.messageService.add({
            severity: "error",
            summary: "Errore",
            detail: "Errore nell'eliminazione degli allegati",
          });
        },
      });
  }

  /**
   * Funzione chiamata dall'html per cancellare un allegato.
   */
  public onDeleteAttachment(allegato: Attachment): void {
    this.attachmentsBoxService
      .deleteHttpCall(allegato.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.messageService.add({
          severity: "success",
          summary: "Allegato",
          detail: "Allegato eliminato con successo",
        });
        // La delete può far scattare la rinumerazione degli allegati e quindi ricarico l'intera lista.
        this.attachmentNodes.set([]);
        this.loadData();
      });
  }

  /**
   *
   * @param nodes
   * @returns
   */
  private getActualPrincipale(nodes: TreeTableNode[]): TreeTableNode {
    for (const node of nodes) {
      if (node.data.principale) {
        return node;
      } else {
        if (node.children) {
          const a = this.getActualPrincipale(node.children);
          if (a) {
            return a;
          }
        }
      }
    }
    return null;
  }

  /**
   * Allegato principale selezionato, salvo sul db
   * Eventualmente setto non principale il precedente.
   * @param event
   */
  public onSetPrincipale(allegatoSelezionato: Attachment, selectedRowNode: TreeTableNode): void {
    if (allegatoSelezionato) {
      const nodeActualPrincipale = this.getActualPrincipale(this.attachmentNodes());
      const attachmentActualPrincipale = nodeActualPrincipale ? (nodeActualPrincipale.data as Attachment) : null;

      const allegatoToUpdate = new Allegato();
      allegatoToUpdate.version = allegatoSelezionato.version;
      allegatoToUpdate.principale = true;
      allegatoToUpdate.id = allegatoSelezionato.id;

      this.attachmentsBoxService
        .patchHttpCall(allegatoToUpdate, allegatoToUpdate.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe((res) => {
          allegatoSelezionato.version = res.version;
          allegatoSelezionato.principale = res.principale;
          this.attachmentNodes.update((nodes) => [...nodes]); // Trigger reactivity for nested property changes
          this.messageService.add({
            severity: "success",
            summary: "Allegato",
            detail: "Allegato principale impostato con successo",
          });

          // Aggiorno i campi su vecchio principale
          if (nodeActualPrincipale) {
            attachmentActualPrincipale.principale = false;
            this.attachmentsBoxService
              .getByIdHttpCall(attachmentActualPrincipale.id)
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: (a: Allegato) => {
                  if (a) {
                    attachmentActualPrincipale.version = a.version;
                    attachmentActualPrincipale.principale = a.principale;
                    this.attachmentNodes.update((nodes) => [...nodes]); // Trigger reactivity for nested property changes
                  }
                },
              });
            /* if (nodeActualPrincipale.parent) {
              this.aggiustaSottoHaPrincipale(nodeActualPrincipale.parent, false);
            } */
          }
          this.removeSottoHaPrincipaleFlags(this.attachmentNodes());
          if (selectedRowNode.parent) {
            this.aggiustaSottoHaPrincipale(selectedRowNode.parent, true);
          }

          this.attachmentNodes.update((nodes) => [...nodes]);
        });
    }
  }

  private removeSottoHaPrincipaleFlags(attachmentNodes: TreeTableNode[]): void {
    for (const node of attachmentNodes) {
      if (node.data.sottoHaPrincipale) {
        node.data.sottoHaPrincipale = false;
      }
      if (node.children) {
        this.removeSottoHaPrincipaleFlags(node.children);
      }
    }
  }

  private aggiustaSottoHaPrincipale(node: TreeTableNode, sottoHaPrincipale: boolean): void {
    node.data.sottoHaPrincipale = sottoHaPrincipale;
    if (node.parent) {
      this.aggiustaSottoHaPrincipale(node.parent, sottoHaPrincipale);
    }
  }

  private getTreeTableNodeById(id: number, nodes: TreeTableNode[]): TreeTableNode {
    for (const node of nodes) {
      if (node.data.id === id) {
        return node;
      } else {
        if (node.children) {
          const n = this.getTreeTableNodeById(id, node.children);
          if (n) {
            return n;
          }
        }
      }
    }
    return null;
  }

  /**
   * Funzione chiamata dall'html, serve a gestire l'hover sull'icona del principale in modo che
   * si capisca che l'icona è cliccabile e che cliccandola si setta come principale.
   * @param event
   * @param allegato
   */
  public manageIconPrincipaleOnMouseHover(event: any, allegato: Attachment): void {
    if (!allegato.principale && event.type === "mouseover") {
      event.target.classList.add("pi-star-fill");
      event.target.classList.remove("pi-star");
    } else if (!allegato.principale && event.type === "mouseout") {
      event.target.classList.remove("pi-star-fill");
      event.target.classList.add("pi-star");
    }
  }

  public buildAndSetFunctionsMenuItems(rowNode: any) {
    this.selectedAttachment.set(rowNode);
    this.functionsMenuItems = this.buildFunctionsMenuItems();
  }

  private buildFunctionsMenuItems() {
    const config = this.config();
    const selectedNode = this.selectedAttachment()?.node;
    const selectedAttachment = selectedNode?.data as Attachment;
    if (!config || !selectedAttachment) {
      return [];
    }
    const items: MenuItem[] = [];

    const docSullaScrivania = selectedAttachment.idDoc.attoriList.some(
      (a) => a.fk_idPersona.id === this.idPersonaLoggedUser && a.sullaScrivania
    );

    const docRegistrato = !!selectedAttachment.idDoc.dataRegistrazione;

    const disableSign =
      selectedAttachment.tipo !== TipoAllegato.ALLEGATO ||
      selectedAttachment.statoFirmaUtente === StatoFirmaUtente.FIRMATO ||
      !this.usaFirmaInternauta() ||
      !docSullaScrivania ||
      docRegistrato;
    if (config.enableSign && this.selectedAttachment() != null) {
      items.push({
        label: "Firma",
        icon: "pi pi-pen-to-square",
        disabled: disableSign,
        command: () => {
          this.apriDialogFirma([selectedAttachment]);
        },
      } as MenuItem);
    }

    if (config.enableDownload) {
      items.push({
        label: "Scarica",
        icon: "pi pi-download",
        disabled: false,
        items: selectedAttachment.downloadOptions,
      } as MenuItem);
    }

    /* if (config.enableSendingOptions) {
      items.push({
        label: "Opzioni di invio",
        icon: "pi pi-send",
        disabled: !docSullaScrivania || docRegistrato,
        items: [
          {
            label: "Invia solo in PDF",
            icon: "pi pi-envelope",
            disabled: false,
            //command: () => this.attachmentsBoxService.sendByEmail(selectedAttachment, this.idDoc()), // TODO: implementare funzione
          },
          {
            label: "Invia solo in foramto originale",
            icon: "", // TODO - icona di spunta solo su opzione scelta. da leggere dal db
            disabled: false,
            //command: () => this.attachmentsBoxService.sendByPec(selectedAttachment, this.idDoc()), // TODO: implementare funzione
          },
        ],
      } as MenuItem);
    } */
    const disableSetAsMain =
      selectedAttachment.principale || selectedAttachment.tipo !== TipoAllegato.ALLEGATO || !docSullaScrivania || docRegistrato;
    if (config.enableSetAsMain) {
      items.push({
        label: "Rendi principale",
        icon: "pi pi-star",
        disabled: disableSetAsMain,
        command: () => this.onSetPrincipale(selectedAttachment, selectedNode),
      });
    }

    const disableExtractAndAttach =
      selectedAttachment.tipo !== TipoAllegato.ALLEGATO ||
      selectedAttachment.idAllegatoEstratto ||
      !docSullaScrivania ||
      docRegistrato;
    if (config.enableExtractAndAttach && selectedAttachment.idAllegatoPadre != null) {
      items.push({
        label: "Estrai e allega",
        icon: "pi pi-folder-open",
        disabled: disableExtractAndAttach,
        // TODO: sentire gdm, riguardo ai file non supportati contenuti in estraibili
        //command: () => this.attachmentsBoxService.extractAndAttach(selectedAttachment, this.idDoc()), // TODO: implemtnare funzione
      } as MenuItem);
    }

    const disableRename = selectedAttachment.tipo !== TipoAllegato.ALLEGATO || !docSullaScrivania || docRegistrato;
    if (config.enableRename) {
      items.push({
        label: "Rinomina",
        icon: "pi pi-pencil",
        disabled: disableRename,
        command: () => this.openRenameDialog(selectedAttachment),
      });
    }

    if (config.enableDelete && selectedAttachment.eliminabile) {
      items.push({
        separator: true,
      });
      items.push({
        styleClass: "danger-menuitem",
        label: "Elimina",
        icon: "pi pi-trash",
        disabled: !selectedAttachment.eliminabile,
        command: () => this.onDeleteAttachment(selectedAttachment),
      });
    }

    return items;
  }

  /**
   * Questo serve per il firmone, se viene vista la stampa unica deve settare come visto il documento per il firmatario
   */
  public settaVisualizzazioneStampaUnica(allegato: Attachment): void {
    this.attachmentsBoxService
      .settaVisualizzazioneStampaUnica(allegato, this.idPersonaLoggedUser)
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => console.log("andato"));
  }

  public massiveSign(): void {
    const selectedAttachments = this.selectedNodes()
      .map((n) => n.data as Attachment)
      .filter((a) => a.statoFirmaUtente !== StatoFirmaUtente.FIRMATO);
    this.apriDialogFirma(selectedAttachments);
  }

  public apriDialogFirma(allegati: Attachment[]): void {
    //this.nomeAllegatoDaFirmare.set(allegato.nome);
    // this.mostraPopUpFirma.set(true);
    //this.idAllegatoDaFirmare.update((arr) => [...arr, allegato.id]);
    // this.idAttorePerFirmare.set(
    //   allegato.firmatariAllegatoList?.find((fa) => fa.idAttore.idPersona.id === this.idPersonaLoggedUser).idAttore.id
    // );
    this.idAttorePerFirmare.set(allegati[0].idDoc.attoriList.find((a) => a.fk_idPersona.id === this.idPersonaLoggedUser).id);
    // this.mostraPopUpFirma.set(true);
    this.allegatiDaFirmare.set(allegati);
    this.mostraPopUpFirma.set(true);
  }

  public chiudiDialogFirma(): void {
    this.mostraPopUpFirma.set(false);
    this.selectedAttachment.set(null);
    this.rowCountSelected.set(0);
  }

  public getVerificaFirmaReport(allegato: Attachment) {
    const verificaOriginale$ =
      allegato.dettagli.originale?.estensione === "pdf" || allegato.dettagli.originale?.estensione === "p7m"
        ? this.attachmentsBoxService
            .verificaFirma(
              allegato.dettagli.originale?.idRepository,
              allegato.idDoc.dataRegistrazione ? allegato.idDoc.dataRegistrazione : allegato.idDoc.dataCreazione
            )
            .pipe(map((value) => (value.status !== 204 ? value.body : "")))
        : of("");

    const verificaOriginaleFirmato$ = allegato.dettagli?.originaleFirmato
      ? this.attachmentsBoxService
          .verificaFirma(
            allegato.dettagli.originaleFirmato.idRepository,
            allegato.idDoc.dataRegistrazione ? allegato.idDoc.dataRegistrazione : allegato.idDoc.dataCreazione
          )
          .pipe(map((value) => (value.status !== 204 ? value.body : "")))
      : of("");

    const verificaOriginaleFirmatoP7m$ = allegato.dettagli?.originaleFirmatoP7m
      ? this.attachmentsBoxService
          .verificaFirma(
            allegato.dettagli.originaleFirmatoP7m.idRepository,
            allegato.idDoc.dataRegistrazione ? allegato.idDoc.dataRegistrazione : allegato.idDoc.dataCreazione
          )
          .pipe(map((value) => (value.status !== 204 ? value.body : "")))
      : of("");

    const verificaConvertitoFirmato$ = allegato.dettagli?.convertitoFirmato
      ? this.attachmentsBoxService
          .verificaFirma(
            allegato.dettagli.convertitoFirmato.idRepository,
            allegato.idDoc.dataRegistrazione ? allegato.idDoc.dataRegistrazione : allegato.idDoc.dataCreazione
          )
          .pipe(map((value) => (value.status !== 204 ? value.body : "")))
      : of("");

    combineLatest([verificaOriginale$, verificaOriginaleFirmato$, verificaOriginaleFirmatoP7m$, verificaConvertitoFirmato$])
      .pipe(takeUntil(this.destroy$))
      .subscribe(([originale, originaleFirmato, originaleFirmatoP7m, convertitoFirmato]) => {
        this.esitoVerificaFirmaHtml.set("");

        if (originale) {
          this.esitoVerificaFirmaHtml.update(
            (current) => current + "<b>VERIFICA FIRMA FILE ORIGINALE:</b><br>" + originale + "<br><br>"
          );
        }

        if (originaleFirmato) {
          this.esitoVerificaFirmaHtml.update(
            (current) => current + "<b>VERIFICA FILE ORIGINALE FIRMATO IN BABEL:</b><br>" + originaleFirmato + "<br><br>"
          );
        }

        if (originaleFirmatoP7m) {
          this.esitoVerificaFirmaHtml.update(
            (current) => current + "<b>VERIFICA FILE ORIGINALE FIRMATO P7M IN BABEL:</b><br>" + originaleFirmatoP7m + "<br><br>"
          );
        }

        if (convertitoFirmato) {
          this.esitoVerificaFirmaHtml.update(
            (current) => current + "<b>VERIFICA FILE CONVERTITO FIRMATO IN BABEL:</b><br>" + convertitoFirmato + "<br><br>"
          );
        }
        this.mostraPopUpCoccarda = true;
      });
  }

  public getColorIconaFirma(allegato: Attachment): string {
    switch (allegato.statoFirmaUtente) {
      case StatoFirmaUtente.NON_FIRMABILE:
        return "gray";
      case StatoFirmaUtente.FIRMABILE:
        return "blue";
      case StatoFirmaUtente.DA_FIRMARE:
        return "orange";
      case StatoFirmaUtente.FIRMATO:
        return "red";
      default:
        return "black";
    }
  }

  private buildFormData(files: File[]): FormData {
    const formData: FormData = new FormData();
    formData.append("idDoc", this.idDoc().toString());
    formData.append("numeroProposta", "6");
    files.forEach((file: File) => {
      formData.append("files", file);
    });
    return formData;
  }

  public onChangeVisibility(event: Event, attachment: Attachment, visibilita: VisibilitaAllegato): void {
    console.log("onChangeVisibility", attachment);

    const allegatoToUpdate = new Allegato();
    allegatoToUpdate.version = attachment.version;
    allegatoToUpdate.visibilita = visibilita;
    allegatoToUpdate.id = attachment.id;
    this.attachmentsBoxService
      .patchHttpCall(allegatoToUpdate, attachment.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        attachment.version = res.version;
        attachment.visibilita = res.visibilita;
        this.attachmentNodes.update((nodes) => [...nodes]); // Trigger reactivity for nested property changes
      });
    this.chooseVisibilityPopup.hide();
  }

  /**
   * Funzione che gestisce l'upload degli allegati
   * @param event
   */
  public uploadHandler(event: { files: File[] }): void {
    this.loading.set(true);
    let formData: FormData = this.buildFormData(event.files);
    this.attachmentsBoxService
      .uploadAttachment(formData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (httpEvent: HttpEvent<any>) => {
          switch (httpEvent.type) {
            case HttpEventType.Response:
              console.log("Upload completato:", httpEvent.body);
              this.messageService.add({ severity: "success", summary: "Successo", detail: "File caricati!" });
              this.fileUploaderAttachments.clear();
              this.resetAndLoadData();
              break;
          }
        },
        error: (err) => {
          console.error("Errore upload:", err);
          this.messageService.add({ severity: "error", summary: "Errore", detail: "Upload fallito. Riprova." });
          this.loading.set(false);
        },
      });
  }

  public onUploadProgress(event: FileProgressEvent): void {
    /* if (event.type === HttpEventType.UploadProgress) {
      const percentDone = event.total ? Math.round((100 * event.loaded) / event.total) : 0;
      console.log(`Progresso upload: ${percentDone}%`);
      // Aggiorna un progress bar in UI, es. con PrimeNG ProgressBar
    } */
  }

  placeholderIndex: number | null = null;

  onDragStart(event: DragEvent, node: TreeTableNode): void {
    // Solo primo livello
    if (!node.parent) {
      this.draggedNode = node;
      event.dataTransfer!.effectAllowed = "move";
      event.dataTransfer!.setData("text/plain", node.key!);
      (event.target as HTMLElement).classList.add("dragging-row");
    } else {
      event.preventDefault();
    }
  }

  onDragOver(event: DragEvent, targetNode: TreeTableNode): void {
    event.preventDefault();

    const el = event.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const offsetY = event.clientY - rect.top;
    const isBottomHalf = offsetY > rect.height / 2;

    // pulizia classi e applicazione top/bottom
    el.classList.remove("drag-over-top", "drag-over-bottom");
    el.classList.add(isBottomHalf ? "drag-over-bottom" : "drag-over-top");

    // calcolo dell'indice placeholder
    const nodes = this.attachmentNodes(); // top-level nodes
    const targetIndex = nodes.findIndex((n) => n.key === targetNode.key);

    // se bottomHalf => drop "dopo" la riga
    const desiredIndex = isBottomHalf ? targetIndex + 1 : targetIndex;
    this.placeholderIndex = desiredIndex;
  }

  onDragLeave(event: DragEvent): void {
    const el = event.currentTarget as HTMLElement;
    el.classList.remove("drag-over-top", "drag-over-bottom");
    // Non azzero placeholderIndex qui: potresti solo attraversare celle/colonne della stessa riga
  }

  /**
   * Questa funzione si occupa di gestire il drop del nodo, capisce dove il nodo si deve posizione e salva il nuovo ordinale
   * NB: Tutti i ragionamenti sono fatti sull'indice che parte da zero. Su Db poi l'ordinale parte da 1 quidni quando vado a salvare faccio +1
   * @param event
   * @param _targetNode
   */
  onDrop(event: DragEvent, _targetNode: TreeTableNode): void {
    event.preventDefault();
    const el = event.currentTarget as HTMLElement;
    el.classList.remove("drag-over-top", "drag-over-bottom");

    // NB: Qui è necessario fare != 0, perché se il valore è 0 viene visto come false
    if (this.draggedNode && this.placeholderIndex != null) {
      const nodes = [...this.attachmentNodes()];
      const from = nodes.findIndex((n) => n.key === this.draggedNode!.key); // From è l'ordinale attuale del nodo che sto spostando

      if (from !== -1) {
        // estrai
        const [draggedItem] = nodes.splice(from, 1); // il nodo che sto spostando

        // se stai trascinando "in giù", l'indice target va decrementato
        let to = this.placeholderIndex; // To è il nuovo ordinale
        if (from < to) {
          // Se sposto in giù, l'indice di inserimento va decrementato perché di fatto sto anche "togliendo" un elemento prima
          to -= 1;
        }

        // bound-check (append in coda se necessario)
        to = Math.max(0, Math.min(to, nodes.length));

        if (from === to) {
          this.draggedNode = null;
          this.placeholderIndex = null;
          document.querySelectorAll(".dragging-row").forEach((el2) => el2.classList.remove("dragging-row"));
          return; // niente da fare
        }

        nodes.splice(to, 0, draggedItem);
        this.attachmentNodes.set(nodes);

        console.log(
          "Nuovo ordine da salvare:",
          nodes.map((n, index) => ({ id: n.data.id, ordinale: index + 1 }))
        );

        const nuovoOrdinale = to + 1; // ordinale parte da 1, non da 0

        const allegatoToUpdate = new Allegato();
        allegatoToUpdate.version = draggedItem.data.version;
        allegatoToUpdate.ordinale = nuovoOrdinale;
        allegatoToUpdate.id = draggedItem.data.id;
        this.attachmentsBoxService
          .patchHttpCall(allegatoToUpdate, draggedItem.data.id)
          .pipe(takeUntil(this.destroy$))
          .subscribe((res) => {
            console.log("Ordinamento salvato");
            // this.loadData(); // Ricarco tutto perché probabilmente molti ordinali sono cambiati
            // forse non serve ricaricare, perché anche se l'ordinale che è scritto sugli attachment che vedo è sbalgiato,
            // avendolo aggiornato tramite trigger non ho agigonrato il verison, quidni di fatto l'utente può continuare a fare roba e non cmabia nulla
            // basta che non venga risalvato un allegato con il suo oridnale sbalgiato, ma perché dovrebbe, se qualcuno lo fa, sbalgia.
            draggedItem.data.version = res.version;
            draggedItem.data.ordinale = res.ordinale;
          });

        this.messageService.add({
          severity: "success",
          summary: "Ordinamento",
          detail: "Allegati riordinati. Salvare le modifiche.",
        });
      }
    }

    this.draggedNode = null;
    this.placeholderIndex = null;
    document.querySelectorAll(".dragging-row").forEach((el2) => el2.classList.remove("dragging-row"));
  }

  onDragEnd(event: DragEvent) {
    this.draggedNode = null;
    this.placeholderIndex = null;
    (event.target as HTMLElement).classList.remove("dragging-row");
    document
      .querySelectorAll(".drag-over-top, .drag-over-bottom")
      .forEach((el) => el.classList.remove("drag-over-top", "drag-over-bottom"));
  }

  public openRenameDialog(attachment: Attachment): void {
    this.attachmentToRename.set(attachment);
    this.newAttachmentName.set(attachment.nome);
    this.mostraRenameDialog.set(true);
    this.validateName();
  }

  public closeRenameDialog(): void {
    this.mostraRenameDialog.set(false);
    this.attachmentToRename.set(null);
    this.newAttachmentName.set("");
    this.nameError.set("");
  }

  public renameAttachment(): void {
    const attachment = this.attachmentToRename();
    const newName = this.newAttachmentName().trim();

    if (!attachment || !newName) {
      this.messageService.add({
        severity: "error",
        summary: "Errore",
        detail: "Il nome non può essere vuoto",
      });
      return;
    }

    // Validation: no forbidden characters (basic validation)
    const forbiddenChars = /[<>:"/\\|?*\x00-\x1f]/;
    if (forbiddenChars.test(newName)) {
      this.messageService.add({
        severity: "error",
        summary: "Errore",
        detail: "Il nome contiene caratteri non consentiti",
      });
      return;
    }

    const allegatoToUpdate = new Allegato();
    allegatoToUpdate.version = attachment.version;
    allegatoToUpdate.nome = newName;
    allegatoToUpdate.id = attachment.id;

    this.attachmentsBoxService
      .patchHttpCall(allegatoToUpdate, attachment.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          attachment.version = res.version;
          attachment.nome = res.nome;
          this.attachmentNodes.update((nodes) => [...nodes]); // Trigger reactivity for nested property changes
          this.messageService.add({
            severity: "success",
            summary: "Rinomina",
            detail: "Allegato rinominato con successo",
          });
          this.closeRenameDialog();
        },
        error: (err) => {
          this.messageService.add({
            severity: "error",
            summary: "Errore",
            detail: "Errore nella rinomina dell'allegato",
          });
        },
      });
  }

  public validateName(): void {
    const newName = this.newAttachmentName().trim();
    if (!newName) {
      this.nameError.set("Il nome non può essere vuoto");
      return;
    }
    const forbiddenChars = /[<>:"/\\|?*\x00-\x1f]/;
    if (forbiddenChars.test(newName)) {
      this.nameError.set("Il nome contiene caratteri non consentiti");
    } else {
      this.nameError.set("");
    }
  }

  /**
   * Lifecycle hook per gestire la distruzione del componente
   * Risolve il memory leak unsubscribendo tutte le subscriptions
   * 1. Unsubscribe di tutte le subscriptions nell'array
   * 2. Emit e complete del Subject destroy$ per fermare tutte le pipe takeUntil
   * 3. Emit e complete del Subject cancelLoad$ per fermare eventuali chiamate in corso
   * 4. Triple protection: array subscriptions, cancelLoad$, destroy$
   */
  ngOnDestroy(): void {
    console.log("DEBUG: ngOnDestroy chiamato, unsubscribendo", this.subscriptions.length, "subscriptions");
    this.subscriptions.forEach((sub) => sub.unsubscribe());
    this.subscriptions = [];
    this.cancelLoad$.next(); // FIX: Cancella eventuali chiamate in corso
    this.cancelLoad$.complete();
    this.destroy$.next();
    this.destroy$.complete();
  }
}
