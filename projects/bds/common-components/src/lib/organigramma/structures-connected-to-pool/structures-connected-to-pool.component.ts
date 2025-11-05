import { Component, input, Input, OnInit } from "@angular/core";
import {
  ENTITIES_STRUCTURE,
  PermessoEntitaStoredProcedure,
  StoricoRelazione,
  StoricoRelazioneService,
  Struttura,
  StrutturaService,
} from "@bds/internauta-model";
import {
  AdditionalDataDefinition,
  FilterDefinition,
  FiltersAndSorts,
  FILTER_TYPES,
  PagingConf,
  SortDefinition,
} from "@bds/next-sdr";
import { MessageService } from "primeng/api";
import { DataOrganigrammaMode } from "../organigramma.utils";

@Component({
  selector: "structures-connected-to-pool",
  templateUrl: "./structures-connected-to-pool.component.html",
  styleUrls: ["./structures-connected-to-pool.component.scss"],
  standalone: false,
})
export class StructuresConnectedToPoolComponent implements OnInit {
  /* 
    Le strutture connesse ad un pool lo sono tramite 
    il permesso CONNESSO (eventualmente tramite propagazione)
  */
  public totalRecords = 0;
  public struttureConnesse: any[] = [];
  public _strutturaSelezionata: Struttura = null;
  public _dataRiferimento: Date;
  public dataOrganigrammaMode = input.required<DataOrganigrammaMode>();

  private pageConfNoLimit: PagingConf = {
    conf: {
      page: 0,
      size: 999999,
    },
    mode: "PAGE",
  };

  @Input() set strutturaSelezionata(value: Struttura) {
    this._strutturaSelezionata = value;
    if (this.dataRiferimento || this.dataOrganigrammaMode() === DataOrganigrammaMode.NOW) {
      this.loadData();
    }
  }

  get strutturaSelezionata(): Struttura {
    return this._strutturaSelezionata;
  }

  @Input() set dataRiferimento(value: Date) {
    if (value) {
      this._dataRiferimento = value;
      if (this.strutturaSelezionata) {
        this.loadData();
      }
    }
  }

  get dataRiferimento(): Date {
    return this._dataRiferimento;
  }

  constructor(
    private storicoRelazioneService: StoricoRelazioneService,
    private strutturaService: StrutturaService,
    private messageService: MessageService
  ) {}

  ngOnInit() {}

  /**
   * Arrivo qui che ho sia data che struttura selezionata.
   * Devo caricare sia i Pool figli che i permessi-pool a cui
   * la struttura selezionata e "CONNESSO"
   */
  private loadData() {
    this.struttureConnesse = [];
    this.totalRecords = 0;

    const filtersAndSorts: FiltersAndSorts = new FiltersAndSorts();
    filtersAndSorts.addFilter(new FilterDefinition("id", FILTER_TYPES.not_string.equals, this.strutturaSelezionata.id));

    this.strutturaService
      .getData(
        ENTITIES_STRUCTURE.baborg.struttura.customProjections.UfficioWithStruttureConnesseCustom,
        filtersAndSorts,
        null,
        this.pageConfNoLimit
      )
      .subscribe(
        (res) => {
          if (res && res.results && res.results[0] && res.results[0].permessiUfficio) {
            const oggettonePermessiList: PermessoEntitaStoredProcedure[] = res.results[0]
              .permessiUfficio as PermessoEntitaStoredProcedure[];
            oggettonePermessiList.forEach((o) => {
              this.struttureConnesse.push({
                id: o.soggetto.id_provenienza,
                nome: o.soggetto.descrizione,
                propaga: o.categorie[0].permessi[0].propaga_soggetto,
                padre: false,
              });
            });
          }
        },
        (err) => {
          this.messageService.add({
            severity: "error",
            summary: "Errore nel backend",
            detail: "Errore nello scaricamento delle strutture connesse.",
          });
        }
      );

    this.storicoRelazioneService
      .getData(
        ENTITIES_STRUCTURE.baborg.storicorelazione.standardProjections.StoricoRelazioneWithIdStrutturaPadre,
        this.buildFiltersAndSortsPerSonsPools(),
        null,
        this.pageConfNoLimit
      )
      .subscribe(
        (res) => {
          if (res && res.results) {
            const relazioni: StoricoRelazione[] = res.results as StoricoRelazione[];
            relazioni.forEach((r) => {
              this.struttureConnesse.push({
                id: r.idStrutturaPadre.id,
                nome: r.idStrutturaPadre.nome,
                propaga: false,
                padre: true,
              });
            });
          }
          console.log("ecco qua il mio papi", res);
        },
        (err) => {
          this.messageService.add({
            severity: "error",
            summary: "Errore nel backend",
            detail: "Errore nello scaricamento degli uffici figli.",
          });
        }
      );
  }

  /**
   * Creo il filtro per trovare il padre del pool selezionato
   * @returns
   */
  private buildFiltersAndSortsPerSonsPools(): FiltersAndSorts {
    const initialFiltersAndSorts = new FiltersAndSorts();
    initialFiltersAndSorts.addFilter(
      new FilterDefinition("idStrutturaFiglia.id", FILTER_TYPES.not_string.equals, this.strutturaSelezionata.id)
    );
    initialFiltersAndSorts.addFilter(new FilterDefinition("idStrutturaFiglia.ufficio", FILTER_TYPES.not_string.equals, true));
    if (this.dataRiferimento && this.dataOrganigrammaMode() === DataOrganigrammaMode.CHOOSE_DATE) {
      initialFiltersAndSorts.addAdditionalData(
        new AdditionalDataDefinition("dataRiferimento", this.dataRiferimento.getTime().toString())
      );
    }
    return initialFiltersAndSorts;
  }
}
