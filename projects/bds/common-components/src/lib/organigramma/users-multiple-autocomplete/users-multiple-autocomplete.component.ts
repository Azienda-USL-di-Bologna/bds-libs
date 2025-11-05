import { Component, OnInit, Input, Output, EventEmitter, input } from "@angular/core";
import { UtenteStruttura, Struttura, Azienda, UtenteStrutturaService, ENTITIES_STRUCTURE } from "@bds/internauta-model";
import {
  FiltersAndSorts,
  FilterDefinition,
  FILTER_TYPES,
  AdditionalDataDefinition,
  SortDefinition,
  SORT_MODES,
} from "@bds/next-sdr";
import { Subscription } from "rxjs";
import { FormsModule } from "@angular/forms";
import { AutoCompleteModule } from "primeng/autocomplete";
import { DataOrganigrammaMode } from "../organigramma.utils";

@Component({
  selector: "lib-users-multiple-autocomplete",
  templateUrl: "./users-multiple-autocomplete.component.html",
  styleUrls: ["./users-multiple-autocomplete.component.scss"],
  imports: [AutoCompleteModule, FormsModule],
  standalone: true,
})
export class UsersMultipleAutocompleteComponent implements OnInit {
  private _placeholder = "Cerca utente...";
  public utentiSelezionati: UtenteStruttura[] = [];
  private subscriptionInSearching: Subscription = null;
  public _utentiIniziali: UtenteStruttura[] = null;
  public _dataRiferimento: Date;
  public filteredUtenti: UtenteStruttura[];
  public _struttura: Struttura;
  public _enabled: boolean = true;
  public _azienda: Azienda;
  private _additionalFilters: FilterDefinition[];
  private _additionalDatas: AdditionalDataDefinition[];
  public _showOnlyUser: boolean = false;
  public _showPool: boolean = true;
  public _afferenzaDiretta: boolean = false;
  public _soloAccesi: boolean = true;
  public dataOrganigrammaMode = input.required<DataOrganigrammaMode>();

  @Input() set showPool(value: boolean) {
    this._showPool = !!value;
  }

  @Input() set showOnlyUser(value: boolean) {
    this._showOnlyUser = !!value;
  }

  @Input() set enabled(value: boolean) {
    this._enabled = value;
  }

  @Input() set struttura(value: Struttura) {
    this._struttura = value;
  }

  @Input() set azienda(value: Azienda) {
    this._azienda = value;
  }

  @Input() set afferenzaDiretta(value: boolean) {
    this._afferenzaDiretta = !!value;
  }

  @Input() set soloAccesi(value: boolean) {
    this._soloAccesi = value;
  }

  get azienda(): Azienda {
    return this._azienda;
  }

  @Input() set placeholder(value: string) {
    this._placeholder = value;
  }

  get placeholder(): string {
    return this._placeholder;
  }

  @Input() public set dataRiferimento(value: Date) {
    if (value) {
      this._dataRiferimento = value;
    }
  }

  public get dataRiferimento(): Date {
    return this._dataRiferimento;
  }

  @Input() set utentiIniziali(value: UtenteStruttura[]) {
    this._utentiIniziali = value;
    this.setNomeCampoDaMostrare(this._utentiIniziali);
    this.utentiSelezionati = this._utentiIniziali;
  }

  @Input() set additionalFilters(value: FilterDefinition[]) {
    this._additionalFilters = value;
  }

  @Input() set additionalDatas(value: AdditionalDataDefinition[]) {
    this._additionalDatas = value;
  }

  @Output() utenteStrutturaSelezionatoEmit = new EventEmitter<UtenteStruttura[]>();

  private filtersAndSorts: FiltersAndSorts;

  constructor(private utenteStrutturaService: UtenteStrutturaService) {}

  ngOnInit() {
    // this._enabled = true;
  }

  private buildFiltersAndSorts(stringToSearch: string): FiltersAndSorts {
    const filtersAndSorts = new FiltersAndSorts();
    //filtersAndSorts.addFilter(new FilterDefinition("idUtente.attivo", FILTER_TYPES.not_string.equals, true));

    if (!this._showPool) {
      filtersAndSorts.addFilter(new FilterDefinition("idStruttura.ufficio", FILTER_TYPES.not_string.equals, false));
    }

    if (this._azienda) {
      filtersAndSorts.addFilter(
        new FilterDefinition("idStruttura.idAzienda.id", FILTER_TYPES.not_string.equals, this.azienda.id)
      );
    }
    if (this._struttura) {
      filtersAndSorts.addFilter(new FilterDefinition("idStruttura.id", FILTER_TYPES.not_string.equals, this._struttura.id));
    }

    if (this._afferenzaDiretta) {
      filtersAndSorts.addFilter(new FilterDefinition("idAfferenzaStruttura.codice", FILTER_TYPES.not_string.equals, "DIRETTA"));
      filtersAndSorts.addFilter(new FilterDefinition("idAfferenzaStruttura.codice", FILTER_TYPES.not_string.equals, "UNIFICATA"));
    }

    if (this._additionalFilters) {
      this._additionalFilters.forEach((additionalFilter) => {
        filtersAndSorts.addFilter(additionalFilter);
      });
    }

    if (stringToSearch) {
      /*  filtersAndSorts.addAdditionalData(
        new AdditionalDataDefinition(ADDITIONAL_DATA.utentestruttura.filterCombo, stringToSearch.trim())
      ); */
      filtersAndSorts.addFilter(
        new FilterDefinition("idUtente.idPersona.descToSearch", FILTER_TYPES.string.containsIgnoreCase, stringToSearch.trim())
      );
    }
    if (!this._soloAccesi) {
      filtersAndSorts.addAdditionalData(new AdditionalDataDefinition("soloAccesi", this._soloAccesi.toString()));
      filtersAndSorts.addSort(new SortDefinition("idUtente.idPersona.attiva", SORT_MODES.desc));
    }

    if (this.dataRiferimento && this.dataOrganigrammaMode() === DataOrganigrammaMode.NOW) {
      filtersAndSorts.addAdditionalData(
        new AdditionalDataDefinition("dataRiferimento", this._dataRiferimento.getTime().toString())
      );
    }

    if (this._additionalDatas) {
      this._additionalDatas.forEach((additionalData) => {
        filtersAndSorts.addAdditionalData(additionalData);
      });
    }

    filtersAndSorts.addSort(new SortDefinition("idUtente.idPersona.cognome", SORT_MODES.asc));
    filtersAndSorts.addSort(new SortDefinition("idUtente.idPersona.nome", SORT_MODES.asc));

    return filtersAndSorts;
  }

  private filter(event) {
    if (this.subscriptionInSearching) {
      this.subscriptionInSearching.unsubscribe();
      this.subscriptionInSearching = null;
    }

    this.filtersAndSorts = this.buildFiltersAndSorts(event.query);
    this.subscriptionInSearching = this.utenteStrutturaService
      .getData(
        ENTITIES_STRUCTURE.baborg.utentestruttura.customProjections.UtenteStrutturaWithIdAfferenzaStrutturaCustom,
        this.filtersAndSorts,
        null
      )
      .subscribe((data) => {
        if (data && data.results) {
          this.filteredUtenti = data.results;
          this.setNomeCampoDaMostrare(this.filteredUtenti);
        } else {
          this.filteredUtenti = [];
        }
      });
  }

  private select(event) {
    this.utenteStrutturaSelezionatoEmit.emit(this.utentiSelezionati);
  }

  private setNomeCampoDaMostrare(utentiDaModificre: UtenteStruttura[]) {
    utentiDaModificre.forEach((us) => {
      us["campoDaMostrare"] = us.idUtente.idPersona.descrizione;
      if (!this._showOnlyUser) {
        us["campoDaMostrare"] =
          us["campoDaMostrare"] + " (" + us.idStruttura.nome + ") - " + us.idAfferenzaStruttura?.descrizione;
      }
    });
  }
  public handleEvent(nome: string, event) {
    switch (nome) {
      case "completeMethod":
        this.filter(event);
        break;
      case "onSelect":
        this.select(event);
        break;
      case "onClear":
        this.select(null);
        break;
    }
  }
}
