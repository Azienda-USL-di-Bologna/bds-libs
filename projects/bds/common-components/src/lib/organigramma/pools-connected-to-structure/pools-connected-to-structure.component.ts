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
  SORT_MODES,
} from "@bds/next-sdr";
import { MessageService } from "primeng/api";
import { DataOrganigrammaMode } from "../organigramma.utils";

@Component({
  selector: "pools-connected-to-structure",
  templateUrl: "./pools-connected-to-structure.component.html",
  styleUrls: ["./pools-connected-to-structure.component.scss"],
  standalone: false,
})
export class PoolsConnectedToStructureComponent implements OnInit {
  /* 
    I pool connessi ad una struttura sono i pool suoi figli 
    più i pool collegati dal permesso CONNESSO (eventualmente tramite propagazione)
  */
  public totalRecords = 0;
  public pools: any[] = [];
  public _strutturaSelezionata: Struttura = null;
  public _dataRiferimento: Date;
  public expandedRows: { [s: string]: boolean } = {};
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
    this.pools = [];
    this.totalRecords = 0;

    this.storicoRelazioneService
      .getData(
        ENTITIES_STRUCTURE.baborg.storicorelazione.customProjections.StoricoRelazioneWithIdStrutturaFigliaCustom,
        this.buildFiltersAndSortsPerSonsPools(),
        null,
        this.pageConfNoLimit
      )
      .subscribe(
        (res) => {
          if (res && res.results) {
            const relazioni: StoricoRelazione[] = res.results as StoricoRelazione[];
            relazioni.forEach((r) => {
              this.pools.push({
                id: r.idStrutturaFiglia.id,
                nome: r.idStrutturaFiglia.nome,
                tipo: r.idStrutturaFiglia.attributiStruttura.idTipologiaStruttura.tipologia,
                figlia: true,
                fk_idAzienda: r.idStrutturaFiglia.fk_idAzienda,
              });
            });
          }
          this.loadConessi();
          //console.log("ecco qua i miei pool di cui sono padre", res)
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

  private loadConessi() {
    this.strutturaService
      .getData("StrutturaWithPoolConnessiCustom", this.buildFiltersAndSortsPerConnectedPools(), null, this.pageConfNoLimit)
      .subscribe(
        (res) => {
          //console.log("ecco qua i miei pool con cui sono connesso", res)
          if (res && res.results) {
            const oggettonePermessiList: PermessoEntitaStoredProcedure[] = res.results[0]
              .permessiFilteredByAdditionalData as PermessoEntitaStoredProcedure[];
            oggettonePermessiList.forEach((o) => {
              if (!this.pools.some((p) => p.id === o.oggetto.id_provenienza)) {
                this.pools.push({
                  id: o.oggetto.id_provenienza,
                  nome: o.oggetto.descrizione,
                  tipo: o.oggetto.additionalData,
                  figlia: false,
                });
              }
            });
          }
        },
        (err) => {
          this.messageService.add({
            severity: "error",
            summary: "Errore nel backend",
            detail: "Errore nello scaricamento degli uffici connessi.",
          });
        }
      );
  }

  /**
   * Creo il filtro per trovare i figli-pool della struttura selezionata
   * @returns
   */
  private buildFiltersAndSortsPerSonsPools(): FiltersAndSorts {
    const initialFiltersAndSorts = new FiltersAndSorts();
    initialFiltersAndSorts.addFilter(
      new FilterDefinition("idStrutturaPadre.id", FILTER_TYPES.not_string.equals, this.strutturaSelezionata.id)
    );
    initialFiltersAndSorts.addFilter(new FilterDefinition("idStrutturaFiglia.ufficio", FILTER_TYPES.not_string.equals, true));
    initialFiltersAndSorts.addSort(new SortDefinition("idStrutturaFiglia.nome", SORT_MODES.asc));
    if (this.dataRiferimento && this.dataOrganigrammaMode() === DataOrganigrammaMode.CHOOSE_DATE) {
      initialFiltersAndSorts.addAdditionalData(
        new AdditionalDataDefinition("dataRiferimento", this.dataRiferimento.getTime().toString())
      );
    }
    return initialFiltersAndSorts;
  }

  /**
   * Creo il filtro per trovare i pool connessi alla struttura selezionata
   * @returns
   */
  private buildFiltersAndSortsPerConnectedPools(): FiltersAndSorts {
    const initialFiltersAndSorts = new FiltersAndSorts();
    initialFiltersAndSorts.addFilter(new FilterDefinition("id", FILTER_TYPES.not_string.equals, this.strutturaSelezionata.id));
    if (this.dataRiferimento && this.dataOrganigrammaMode() === DataOrganigrammaMode.CHOOSE_DATE) {
      initialFiltersAndSorts.addAdditionalData(
        new AdditionalDataDefinition("dataRiferimento", this.dataRiferimento.getTime().toString())
      );
    }
    initialFiltersAndSorts.addAdditionalData(new AdditionalDataDefinition("ambitiPermesso", "BABORG"));
    initialFiltersAndSorts.addAdditionalData(new AdditionalDataDefinition("tipiPermesso", "UFFICIO"));
    initialFiltersAndSorts.addAdditionalData(new AdditionalDataDefinition("predicatiPermesso", "CONNESSO"));
    initialFiltersAndSorts.addAdditionalData(new AdditionalDataDefinition("dammiPermessiVirtuali", "true"));
    return initialFiltersAndSorts;
  }
}
