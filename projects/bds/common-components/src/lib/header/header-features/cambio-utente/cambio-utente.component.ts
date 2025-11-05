import { Component, OnInit, ViewChild, Output, EventEmitter } from "@angular/core";
import { CambioUtenteService } from "./cambio-utente.service";
import { Utente, Persona, ENTITIES_STRUCTURE } from "@bds/internauta-model";
import { AutoComplete } from "primeng/autocomplete";
import {
  AdditionalDataDefinition,
  FilterDefinition,
  SortDefinition,
  FiltersAndSorts,
  SORT_MODES,
  FILTER_TYPES,
} from "@bds/next-sdr";
import { Subscription } from "rxjs";

@Component({
  selector: "cambio-utente",
  templateUrl: "./cambio-utente.component.html",
  styleUrls: ["./cambio-utente.component.scss"],
  standalone: false,
})
export class CambioUtenteComponent implements OnInit {
  public utenteSelezionato: string = "";
  personeSuggestions: Utente[] = [];
  selectedPersona: Utente = null;
  changeUserVisible = true;
  initialFilter: FiltersAndSorts;

  private subscriptionInSearching: Subscription = null;

  constructor(private cambioUtenteService: CambioUtenteService) {}

  @ViewChild("autoComplete") private autoComplete: AutoComplete;
  @Output("onUtenteSelectedEmitter") public onUtenteSelectedEmitter: EventEmitter<Utente> = new EventEmitter<Utente>();

  ngOnInit() {
    this.initialFilter = new FiltersAndSorts();
    this.initialFilter.addSort(new SortDefinition("idPersona.descrizione", SORT_MODES.asc));
    this.initialFilter.addAdditionalData(new AdditionalDataDefinition("OperationRequested", "CambioUtente"));
  }

  public search(str: string): void {
    if (this.subscriptionInSearching) {
      this.subscriptionInSearching.unsubscribe();
      this.subscriptionInSearching = null;
    }

    if (!str) {
      return;
    }

    str = str.trim();

    if (str.length === 0) {
      return;
    }

    const filter: FiltersAndSorts = new FiltersAndSorts();
    filter.addFilter(new FilterDefinition("idPersona.descToSearch", FILTER_TYPES.string.containsIgnoreCase, str));
    this.subscriptionInSearching = this.cambioUtenteService
      .getData(ENTITIES_STRUCTURE.baborg.utente.standardProjections.UtenteWithIdAziendaAndIdPersona, this.initialFilter, filter)
      .subscribe((k) => {
        this.onClear();
        if (k && k.results && k.results.length > 0) {
          this.personeSuggestions = k.results;
          this.personeSuggestions.forEach(
            (el) => (el.idPersona.descrizione += " (" + el.idPersona.codiceFiscale + ") " + "- " + el.idAzienda.nome)
          );
        }

        switch (this.personeSuggestions.length) {
          case 0:
            const dummyUtente: Utente = new Utente();
            const dummyPersona: Persona = new Persona();
            dummyPersona.descrizione = "Nessun Risultato";
            dummyUtente.idPersona = dummyPersona;
            dummyUtente.id = null;
            this.personeSuggestions.push(dummyUtente);
            break;
        }
      });
  }

  onClear() {
    this.personeSuggestions = [];
    this.selectedPersona = null;
  }

  onClose() {
    this.changeUserVisible = false;
    this.onUtenteSelectedEmitter.emit(null);
  }

  onUtenteSelected(selected: any) {
    const utente = selected.value;
    if (utente.id === null) {
      return;
    }
    this.selectedPersona = utente;
  }

  onUtenteSelectionConfirmed() {
    if (this.autoComplete.value !== "" && this.autoComplete.value !== null) {
      this.onUtenteSelectedEmitter.emit(this.selectedPersona);
    }
  }
  onKeyTabPressed(event: any) {
    event.preventDefault();
  }
}
