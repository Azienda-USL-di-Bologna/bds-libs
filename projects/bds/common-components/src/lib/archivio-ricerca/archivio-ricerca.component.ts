import { Component, Input, OnInit, Output, EventEmitter, ChangeDetectorRef } from "@angular/core";
import {
  Archivio,
  ArchivioDetailView,
  ArchivioDetailViewService,
  DecimalePredicato,
  ENTITIES_STRUCTURE,
  StatoArchivio,
} from "@bds/internauta-model";
import { JwtLoginService, UtenteUtilities } from "@bds/jwt-login";
import {
  AdditionalDataDefinition,
  FilterDefinition,
  FiltersAndSorts,
  FILTER_TYPES,
  NextSDREntityProvider,
  SortDefinition,
  SORT_MODES,
} from "@bds/next-sdr";
import { MessageService } from "primeng/api";
import { Subscription } from "rxjs/internal/Subscription";

@Component({
    selector: "app-archivio-ricerca",
    templateUrl: "./archivio-ricerca.component.html",
    styleUrls: ["./archivio-ricerca.component.scss"],
    standalone: false
})
export class ArchivioRicercaComponent implements OnInit {
  public _enabled: boolean = true;
  public _tooltip: string = "Fascicolo";

  @Input("idAzienda") idAzienda: number;
  @Input("livello") livello: number = 0;
  @Input("trovaSoloAperti") trovaSoloAperti: boolean = false;
  @Input("permessoMinimo") permessoMinimo: DecimalePredicato = null;
  @Input("placeholder") placeholder = "Cerca o scegli con la freccia ...";
  @Input() set enabled(value: boolean) {
    this._enabled = value;
  }
  public _archivio: ArchivioDetailView;
  @Input() set archivio(value: ArchivioDetailView | Archivio) {
    if (value) {
      value["label"] = "[" + value.numerazioneGerarchica + "] " + value.oggetto;
      this._archivio = value as ArchivioDetailView;
    } else if (value === null) {
      this._archivio = value as ArchivioDetailView;
    }
  }
  // @Output("archivioChange") archivioSelectedEvent: EventEmitter<ArchivioDetailView> = new EventEmitter<ArchivioDetailView>();
  @Input() set tooltip(value: string) {
    this._tooltip = value;
  }

  get archivio() {
    return this._archivio;
  }
  /* @Input() set idArchivio(value: number) {
    if (this._idArchivio) {
      const filterAndSort = new FiltersAndSorts()
      filterAndSort.addFilter(new FilterDefinition("id", FILTER_TYPES.not_string.equals, value));
      this.subscriptions.push(
        this.serviceToGetData
          .getData(this.projectionToGetData, filterAndSort)
          .subscribe(data => {
            Object.assign(this._archivio, <ArchivioDetailView>data.results[0]);
            // this._archivio = <ArchivioDetailView>data.results[0];
            console.log(this._archivio);
          }));
    }
  } */

  @Output("archivioSelectedEvent") archivioSelectedEvent = new EventEmitter<{ arch: object }>();

  public subscriptions: Subscription[] = [];

  public filteredArchivi: ArchivioDetailView[] = [];
  private serviceToGetData: NextSDREntityProvider = null;
  private projectionToGetData: string = null;
  private idpersona: number;

  constructor(
    private loginService: JwtLoginService,
    private archivioDetailViewService: ArchivioDetailViewService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loginService.loggedUser$.subscribe((utente: UtenteUtilities) => {
      if (utente) {
        this.idpersona = utente.getUtente().idPersona.id;
      }
    });
    this.serviceToGetData = this.archivioDetailViewService;
    this.projectionToGetData =
      ENTITIES_STRUCTURE.scripta.archiviodetailview.standardProjections.ArchivioDetailViewWithIdAziendaAndIdPersonaCreazioneAndIdPersonaResponsabileAndIdStruttura;
  }

  public filterArchivio(tscol: string): void {
    const filterAndSort = new FiltersAndSorts();
    filterAndSort.addFilter(new FilterDefinition("idPersona.id", FILTER_TYPES.not_string.equals, this.idpersona));
    filterAndSort.addFilter(new FilterDefinition("idAzienda.id", FILTER_TYPES.not_string.equals, this.idAzienda));
    switch (this.livello) {
      case 1:
        filterAndSort.addFilter(new FilterDefinition("livello", FILTER_TYPES.not_string.equals, 1));
        break;
      case 2:
        filterAndSort.addFilter(new FilterDefinition("livello", FILTER_TYPES.not_string.equals, 1));
        filterAndSort.addFilter(new FilterDefinition("livello", FILTER_TYPES.not_string.equals, 2));
        break;
    }
    filterAndSort.addFilter(new FilterDefinition("tscol", FILTER_TYPES.not_string.equals, tscol));
    filterAndSort.addSort(new SortDefinition("ranking", SORT_MODES.desc));
    if (this.permessoMinimo !== null) {
      filterAndSort.addAdditionalData(new AdditionalDataDefinition("OperationRequested", "FilterBitPermessoMinimo"));
      filterAndSort.addAdditionalData(new AdditionalDataDefinition("BitPermessoMinimo", this.permessoMinimo.toString()));
    } else {
      filterAndSort.addAdditionalData(new AdditionalDataDefinition("OperationRequested", "FilterBitGOEModifica"));
    }

    if (this.trovaSoloAperti) {
      filterAndSort.addFilter(new FilterDefinition("stato", FILTER_TYPES.not_string.equals, StatoArchivio.APERTO));
    }

    this.subscriptions.push(
      this.serviceToGetData.getData(this.projectionToGetData, filterAndSort).subscribe({
        next: (data: any) => {
          this.filteredArchivi = [];
          //console.log(data);
          if (data?.results?.length > 0) {
            this.filteredArchivi = data.results;
            this.filteredArchivi.forEach((el) => {
              el["label"] = "[" + el.numerazioneGerarchica + "] " + el.oggetto;
            });
          }
        },
        error: (err) => {
          console.log("Error");
          this.messageService.add({
            severity: "warn",
            summary: "Attenzione",
            detail: `Si è verificato un errore nel caricamento, contattare Babelcare`,
          });
        },
      })
    );
  }

  public setArchivioSelected() {
    // this.archivioSelectedEvent.emit({this.archivio });
    this.archivioSelectedEvent.emit({ arch: this.archivio });
  }

  public ngOnDestroy(): void {
    if (this.subscriptions) {
      this.subscriptions.forEach((s) => s.unsubscribe());
    }
    this.subscriptions = [];
  }
}
