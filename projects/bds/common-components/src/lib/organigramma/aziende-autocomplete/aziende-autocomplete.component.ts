import { Component, OnInit, Input, Output, EventEmitter } from "@angular/core";
import { Azienda, AziendaService, CODICI_RUOLO, MODULI_RUOLO } from "@bds/internauta-model";
import { Subscription } from "rxjs";
import { UtenteUtilities, JwtLoginService } from "@bds/jwt-login";
import { FiltersAndSorts, FilterDefinition, FILTER_TYPES, SortDefinition, SORT_MODES } from "@bds/next-sdr";

@Component({
  selector: "lib-aziende-autocomplete",
  templateUrl: "./aziende-autocomplete.component.html",
  styleUrls: ["./aziende-autocomplete.component.scss"],
  standalone: false,
})
export class AziendeAutocompleteComponent implements OnInit {
  public filteredAziende: Azienda[];
  public _descrizioneIniziale: string;
  public _enabled: boolean = true;
  public _readonly: boolean = false;
  public _filterByRole: boolean = false;
  public _azienda: Azienda;
  private subscriptions: Subscription[] = [];
  private loggedUtenteUtilities: UtenteUtilities;
  public _multiple: boolean = false;
  private _idAziendeSceglibili: number[];
  private _moduliRuoli: MODULI_RUOLO[] = [MODULI_RUOLO.GENERALE];

  private COD_AZIENDA_INESISTENTE = "999";

  @Input() set azienda(value: Azienda) {
    if (value) {
      this._azienda = value;
      this.aziendaChange.emit(value);
    }
  }

  @Input() set enabled(value: boolean) {
    this._enabled = value;
  }

  @Input() set readonly(value: boolean) {
    this._readonly = value;
  }

  /**
   * se true mostro solo le aziende che l'utente può vedere in base al ruolo. La politica è la seguente
   * CI: vede tutte le aziende
   * CA: vede solo le aziende di cui è CA
   * altri ruoli aziendali: non vedo niente
   */
  @Input() set filterByRole(value: boolean) {
    this._filterByRole = value;
  }

  @Input() set multiple(value: boolean) {
    this._multiple = value;
  }

  @Input() set idAziendeSceglibili(value: number[]) {
    this._idAziendeSceglibili = value;
  }

  @Input() set moduliRuoli(value: MODULI_RUOLO[]) {
    if (value) {
      this._moduliRuoli = value;
    }
  }

  @Output() aziendaChange: EventEmitter<Azienda> = new EventEmitter();

  private filtersAndSorts: FiltersAndSorts;

  constructor(private aziendaService: AziendaService, private loginService: JwtLoginService) {
    this.subscriptions.push(
      this.loginService.loggedUser$.subscribe((utenteUtilities: UtenteUtilities) => {
        this.loggedUtenteUtilities = utenteUtilities;
      })
    );
  }

  ngOnInit() {}

  private buildFiltersAndSorts(stringToSearch: string): FiltersAndSorts {
    const filtersAndSorts = new FiltersAndSorts();
    if (this._filterByRole) {
      if (this.loggedUtenteUtilities.hasRole(CODICI_RUOLO.CA)) {
        this.loggedUtenteUtilities.getUtente().ruoliUtentiPersona[CODICI_RUOLO.CA][MODULI_RUOLO.GENERALE].forEach((element) => {
          filtersAndSorts.addFilter(new FilterDefinition("codice", FILTER_TYPES.string.equals, element));
        });
      }
      if (this.loggedUtenteUtilities.isResponsabile(true)) {
        this.loggedUtenteUtilities
          .getUtente()
          .codiciAziendeWherePersonaIsResponsabileOrDelegatoDiResponsabile.forEach((element) => {
            filtersAndSorts.addFilter(new FilterDefinition("codice", FILTER_TYPES.string.equals, element));
          });
        /* const ruoliUtentiPersona = this.loggedUtenteUtilities.getUtente().ruoliUtentiPersona[CODICI_RUOLO.R];

        this._moduliRuoli.forEach((moduloRuolo) => {
          if (ruoliUtentiPersona.hasOwnProperty(moduloRuolo)) {
            this.loggedUtenteUtilities.getUtente().ruoliUtentiPersona[CODICI_RUOLO.R][moduloRuolo].forEach((element) => {
              filtersAndSorts.addFilter(new FilterDefinition("codice", FILTER_TYPES.string.equals, element));
            });
          }
        }); */
        // this.loggedUtenteUtilities.getUtente().ruoliUtentiPersona[CODICI_RUOLO.R][MODULI_RUOLO.GENERALE].forEach((element) => {
        //   filtersAndSorts.addFilter(new FilterDefinition("codice", FILTER_TYPES.string.equals, element));
        // });
      } else {
        // se non ho i ruoli richiesti non devo recuperare nessun'azienda. Modo brutto per farlo. filtro per un codice_azienda che non esiste
        //filtersAndSorts.addFilter(new FilterDefinition("codice" , FILTER_TYPES.string.equals, this.COD_AZIENDA_INESISTENTE));
        filtersAndSorts.addFilter(
          new FilterDefinition("codice", FILTER_TYPES.string.equals, this.loggedUtenteUtilities.getUtente().aziendaLogin.codice)
        );
      }
    }
    if (this._idAziendeSceglibili && this._idAziendeSceglibili.length > 0) {
      this._idAziendeSceglibili.forEach((element) => {
        filtersAndSorts.addFilter(new FilterDefinition("id", FILTER_TYPES.not_string.equals, element));
      });
    }
    if (stringToSearch) {
      filtersAndSorts.addFilter(
        new FilterDefinition("descrizione", FILTER_TYPES.string.containsIgnoreCase, stringToSearch.trim())
      );
    }
    filtersAndSorts.addSort(new SortDefinition("descrizione", SORT_MODES.asc));
    return filtersAndSorts;
  }

  private filter(event) {
    this.filtersAndSorts = this.buildFiltersAndSorts(event.query);
    this.aziendaService.getData(null, this.filtersAndSorts).subscribe((data) => {
      if (data && data.results) {
        this.filteredAziende = data.results;
      } else {
        this.filteredAziende = [];
      }
    });
  }

  private select(event) {
    if (!this._multiple) {
      this.aziendaChange.emit(event);
    }
  }

  // serve una gestione diversa per il caso in cui l'autocomplete è multipla oppure no.
  public valueChange(event) {
    // se non si mettesse questo if, nel caso non multiple, scatterebbe l'emit ad ogni carattere che digitiamo
    // mentre vogliamo che venga emesso solo quando si seleziona il campo
    // stranamente quando è multipla invece, non scatta ogni volta e in quel caso voglio avere aggiornato l'array
    // ho bindato al widget e per farlo devo fare l'emit nel ngModelChange
    if (this._multiple) {
      this.aziendaChange.emit(event);
    }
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
