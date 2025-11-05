import { Component, OnInit, Input } from "@angular/core";
import { ENTITIES_STRUCTURE, Struttura, UtenteStruttura, UtenteStrutturaService } from "@bds/internauta-model";
import { LazyLoadEvent } from "primeng/api";
import { buildLazyEventFiltersAndSorts } from "@bds/primeng-plugin";
import { PagingConf, FiltersAndSorts, FilterDefinition, SortDefinition, FILTER_TYPES, SORT_MODES } from "@bds/next-sdr";
import { DatePipe } from "@angular/common";
import { DataOrganigrammaMode } from "../organigramma.utils";

@Component({
  selector: "lib-detail-for-rubrica",
  templateUrl: "./detail-for-rubrica.component.html",
  styleUrls: ["./detail-for-rubrica.component.scss"],
  standalone: false,
})
export class DetailForRubricaComponent implements OnInit {
  public _strutturaSelezionata: Struttura;
  public _utenteStrutturaSelezionato: UtenteStruttura;
  public totaleUtenti: number;
  public nomeStrutturaLabel: string;
  public dataOrganigrammaMode = DataOrganigrammaMode.NOW;

  public cols: any[];

  public utentiStruttura: UtenteStruttura[] = [];
  public utentiStruttura2: UtenteStruttura[] = [];

  public _utenteStrutturaSelezionatoDaCombo: UtenteStruttura = null;
  public _utentiSelezionabili: boolean = false;

  public totalRecords: number;
  public rows: number = 10;

  public loadingUsers: boolean = false;
  public selectedRow: UtenteStruttura;
  public selectedRows: UtenteStruttura[] = [];
  private initialFiltersAndSorts: FiltersAndSorts = new FiltersAndSorts();
  private lazyLoadFiltersAndSorts: FiltersAndSorts = new FiltersAndSorts();

  @Input() set strutturaSelezionata(value: Struttura) {
    this._strutturaSelezionata = value;
    this.loadData(null);
  }

  get strutturaSelezionata(): Struttura {
    return this._strutturaSelezionata;
  }

  @Input() set utenteStrutturaSelezionato(value: UtenteStruttura) {
    this._utenteStrutturaSelezionato = value;
  }

  get utenteStrutturaSelezionato(): UtenteStruttura {
    return this._utenteStrutturaSelezionato;
  }

  public totaleUtentiReceived(value: any) {
    this.totaleUtenti = value;
    this.nomeStrutturaLabel = "";
    this.nomeStrutturaLabel =
      this.totaleUtenti === 1 ? " (" + this.totaleUtenti + " utente)" : " (" + this.totaleUtenti + " utenti)";
  }

  constructor(private utenteStrutturaService: UtenteStrutturaService, private datepipe: DatePipe) {}

  ngOnInit() {}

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

  private loadData(event: LazyLoadEvent) {
    this.loadingUsers = true;

    this.lazyLoadFiltersAndSorts = buildLazyEventFiltersAndSorts(event, this.cols, this.datepipe);

    if (this._strutturaSelezionata) {
      this.initialFiltersAndSorts = this.buildInitialFiltersAndSorts(); // non so se è corretto metterlo qui o forse nel set strutturaSelezionata
      const pageConfNoLimit: PagingConf = {
        conf: {
          page: 0,
          size: 999999,
        },
        mode: "PAGE",
      };
      this.utenteStrutturaService
        .getData(
          ENTITIES_STRUCTURE.baborg.utentestruttura.customProjections.UtenteStrutturaWithIdAfferenzaStrutturaCustom,
          this.initialFiltersAndSorts,
          this.lazyLoadFiltersAndSorts,
          pageConfNoLimit
        )
        .subscribe((data) => {
          this.utentiStruttura = undefined;
          this.totalRecords = 0;
          if (data && data.results && data.page) {
            this.utentiStruttura = <UtenteStruttura[]>data.results;
            this.totalRecords = data.page.totalElements;
            if (this._utenteStrutturaSelezionatoDaCombo) {
              // console.log("_utenteStrutturaSelezionatoDaCombo", this._utenteStrutturaSelezionatoDaCombo);
              // come selectedRow non gli posso passare direttamente this._utenteStrutturaSelezionatoDaCombo, ma devo filtrare this.utentiStruttura basandomi
              this.selectedRow = this.utentiStruttura.filter(
                (e) =>
                  this._utenteStrutturaSelezionatoDaCombo.idUtente.idPersona.codiceFiscale ===
                    e.idUtente.idPersona.codiceFiscale &&
                  this._utenteStrutturaSelezionatoDaCombo.idAfferenzaStruttura.codice === e.idAfferenzaStruttura.codice
              )[0];
              this._utenteStrutturaSelezionatoDaCombo = null;
              // setTimeout(() => {
              //   const selRowsElm: any[] = this.dt.el.nativeElement.getElementsByClassName("row-class ui-state-highlight");
              //   selRowsElm[0].scrollIntoView();
              // }, 0);
            } else if (this.totalRecords > 0) {
              // setTimeout(() => {
              //   const selRowsElm: any[] = this.dt.el.nativeElement.getElementsByClassName("row-class ui-selectable-row");
              //   selRowsElm[0].scrollIntoView();
              // }, 0);
            }
          }
          // this.totalElementsEmit.emit(this.totalRecords);
          this.loadingUsers = false;
        });
    } else {
      // se non ho nessuna struttura selezionata svuoto i dati della tabella,
      // se non lo facevo, al cambio azienda prendevo la selezione della struttura ma in tabella mi rimanevano i vecchi utenti
      this.utentiStruttura = null;
    }
  }

  private buildInitialFiltersAndSorts(): FiltersAndSorts {
    const initialFiltersAndSorts = new FiltersAndSorts();
    initialFiltersAndSorts.addFilter(
      new FilterDefinition("idStruttura.id", FILTER_TYPES.not_string.equals, this._strutturaSelezionata.id)
    );
    initialFiltersAndSorts.addSort(new SortDefinition("idUtente.idPersona.cognome", SORT_MODES.asc));
    initialFiltersAndSorts.addSort(new SortDefinition("idUtente.idPersona.nome", SORT_MODES.asc));
    // initialFiltersAndSorts.rows = NO_LIMIT;

    return initialFiltersAndSorts;
  }
}
