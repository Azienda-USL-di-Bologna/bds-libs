import { Component, OnInit, Input, Output, EventEmitter, input } from "@angular/core";
import { Struttura, Azienda, ENTITIES_STRUCTURE, StoricoRelazione, StoricoRelazioneService } from "@bds/internauta-model";
import { Abilitazione } from "@bds/common-tools";
import {
  FiltersAndSorts,
  FilterDefinition,
  AdditionalDataDefinition,
  FILTER_TYPES,
  SortDefinition,
  SORT_MODES,
  PagingConf,
} from "@bds/next-sdr";
import { DataOrganigrammaMode } from "../organigramma.utils";

@Component({
  selector: "lib-structures-autocomplete",
  templateUrl: "./structures-autocomplete.component.html",
  styleUrls: ["./structures-autocomplete.component.scss"],
  standalone: false,
})
export class StructuresAutocompleteComponent implements OnInit {
  private _placeholder = "Cerca struttura...";
  private strutturaSelezionata: Struttura;
  public _filteredStrutture: Struttura[];
  public _strutturaIniziale: Struttura;
  public _enabled: boolean = true;
  public _clearEnabled: boolean = false;
  public _tooltip: string = "Struttura";
  public _dataRiferimento: Date;
  public _azienda: Azienda;
  private _additionalFilters: FilterDefinition[];
  private _additionalDatas: AdditionalDataDefinition[];
  private setOperationrequested: boolean = false;
  public dataOrganigrammaMode = input<DataOrganigrammaMode>(DataOrganigrammaMode.NOW);

  public _rolesToFilter: string[];
  public _predicatedToFilter: string[];
  public _showPool: boolean = true;

  @Input() filterPerAbilitazioni: Abilitazione[];

  @Input() set filterByRoles(value: string[]) {
    if (value) {
      this._rolesToFilter = value;
    }
  }

  @Input() set placeholder(value: string) {
    if (value) {
      this._placeholder = value;
    }
  }

  get placeholder(): string {
    return this._placeholder;
  }

  @Input() set filterByPredicates(value: string[]) {
    if (value) {
      this._predicatedToFilter = value;
    }
  }

  @Input() set enabled(value: boolean) {
    this._enabled = value;
  }

  @Input() set strutturaIniziale(struttura: Struttura) {
    if (struttura && !struttura["campoDaMostrare"]) {
      struttura["campoDaMostrare"] = struttura.nome + (struttura.codice == null ? "" : " [" + struttura.codice + "]");
    }
    this._strutturaIniziale = struttura;
    this._tooltip = "Struttura";
    if (this._strutturaIniziale) {
      this._tooltip = this._strutturaIniziale.nome;
    }
  }

  @Input() set azienda(value: Azienda) {
    this._azienda = value;
  }
  @Input() set tooltip(value: string) {
    this._tooltip = value;
  }

  @Input() set clearEnabled(value: boolean) {
    if (value) {
      this._clearEnabled = value;
    }
  }

  @Input() set showPool(value: boolean) {
    this._showPool = !!value;
  }

  @Input() set dataRiferimento(value: Date) {
    if (value) {
      this._dataRiferimento = value;
    }
  }

  @Input() set additionalFilters(value: FilterDefinition[]) {
    this._additionalFilters = value;
  }

  @Input() set additionalDatas(value: AdditionalDataDefinition[]) {
    this._additionalDatas = value;
  }

  get azienda(): Azienda {
    return this._azienda;
  }

  @Output() strutturaSelezionataEmit = new EventEmitter<Struttura>();

  constructor(private storicoRelazioneService: StoricoRelazioneService) {}

  ngOnInit() {
    //console.log("blablabla", this._predicatedToFilter);
  }

  private buildInitialFilterAndSorts(): FiltersAndSorts {
    const initialConstraints: FiltersAndSorts = new FiltersAndSorts();
    initialConstraints.addFilter(
      new FilterDefinition("idStrutturaFiglia.idAzienda.id", FILTER_TYPES.not_string.equals, this.azienda.id)
    );
    if (!this._showPool) {
      initialConstraints.addFilter(new FilterDefinition("idStrutturaFiglia.ufficio", FILTER_TYPES.not_string.equals, false));
    }
    initialConstraints.addSort(new SortDefinition("idStrutturaFiglia.nome", SORT_MODES.asc));

    if (this._rolesToFilter && this._rolesToFilter.length > 0) {
      let ruoloStringList: string = "";
      this._rolesToFilter.forEach((ruolo) => {
        ruoloStringList += ruolo + ";";
      });
      if (ruoloStringList.endsWith(";")) {
        ruoloStringList = ruoloStringList.substr(0, ruoloStringList.length - 1);
      }
      const additionalDataRuolo: AdditionalDataDefinition = new AdditionalDataDefinition("ruoli", ruoloStringList);

      this.setOperationrequested = true;
      initialConstraints.addAdditionalData(new AdditionalDataDefinition("OperationRequested", "FilterStruttureRuolo"));
      initialConstraints.addAdditionalData(additionalDataRuolo);
    }

    if (this.filterPerAbilitazioni && this.filterPerAbilitazioni.length > 0) {
      if (!this.setOperationrequested) {
        this.setOperationrequested = true;
        initialConstraints.addAdditionalData(new AdditionalDataDefinition("OperationRequested", "FilterStruttureRuolo"));
      }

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
      initialConstraints.addAdditionalData(additionalDataAbilitazioni);
    }

    if (this._predicatedToFilter && this._predicatedToFilter.length > 0) {
      let predicatiStringList: string = "";
      this._predicatedToFilter.forEach((predicato) => {
        predicatiStringList += predicato + ";";
      });
      if (predicatiStringList.endsWith(";")) {
        predicatiStringList = predicatiStringList.substr(0, predicatiStringList.length - 1);
      }

      const additionalDataPredicati: AdditionalDataDefinition = new AdditionalDataDefinition(
        "predicati",
        predicatiStringList.split(",").join(";")
      );
      if (!this.setOperationrequested) {
        this.setOperationrequested = true;
        initialConstraints.addAdditionalData(new AdditionalDataDefinition("OperationRequested", "FilterStruttureRuolo"));
      }
      initialConstraints.addAdditionalData(additionalDataPredicati);
    }
    if (this._additionalFilters) {
      this._additionalFilters.forEach((additionalFilter) => {
        initialConstraints.addFilter(additionalFilter);
      });
    }

    if (this.dataRiferimento && this.dataOrganigrammaMode() === DataOrganigrammaMode.CHOOSE_DATE) {
      const additionalData: AdditionalDataDefinition = new AdditionalDataDefinition(
        "dataRiferimento",
        this._dataRiferimento.getTime().toString()
      );
      initialConstraints.addAdditionalData(additionalData);
    }

    if (this._additionalDatas) {
      this._additionalDatas.forEach((additionalData) => {
        initialConstraints.addAdditionalData(additionalData);
      });
    }

    return initialConstraints;
  }

  public createQueryParams(filterAndSorts: FiltersAndSorts, event: any): FiltersAndSorts {
    if (event && event.query) {
      filterAndSorts.addFilter(
        new FilterDefinition("idStrutturaFiglia.nome", FILTER_TYPES.string.containsIgnoreCase, event.query.trim())
      );
    }
    return filterAndSorts;
  }

  private buildPageConfig(): PagingConf {
    const pageConf: PagingConf = {
      conf: {
        page: 0,
        size: 20,
      },
      mode: "PAGE",
    };
    return pageConf;
  }

  private filter(event) {
    this.storicoRelazioneService
      .getData(
        ENTITIES_STRUCTURE.baborg.storicorelazione.standardProjections.StoricoRelazioneWithIdStrutturaFiglia,
        this.createQueryParams(this.buildInitialFilterAndSorts(), event),
        null,
        this.buildPageConfig()
      )
      .subscribe((res) => {
        this._filteredStrutture = this.trasformValuesAfterSearch(res.results);
      });
  }

  private select(event) {
    this.strutturaSelezionata = event;
    // console.log("STRUTTURA SELEZIONATA = ", event);
    //this._tooltip=this.strutturaSelezionata.nome
    this.strutturaSelezionataEmit.emit(this.strutturaSelezionata);
  }

  public handleEvent(nome: string, event) {
    switch (nome) {
      case "completeMethod":
        this.filter(event);
        break;
      case "onSelect":
        this.select(event.value);
        break;
      case "onClear":
        this.select(null);
        //this._tooltip = "Struttura"
        break;
    }
  }

  public trasformValuesAfterSearch(values: StoricoRelazione[]): any[] {
    const strutture: Struttura[] = values.map((sr) => sr.idStrutturaFiglia);
    strutture.forEach((struttura) => {
      struttura["campoDaMostrare"] = struttura.nome + (struttura.codice == null ? "" : " [" + struttura.codice + "]");
    });

    return strutture;
  }
}
