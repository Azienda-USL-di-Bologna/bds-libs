import { Component, OnInit, Input, Output, EventEmitter, signal } from "@angular/core";
import { Azienda, MODULI_RUOLO, Struttura, UtenteStruttura } from "@bds/internauta-model";
import { LOCAL_IT, Abilitazione } from "@bds/common-tools";
import { DataOrganigrammaMode } from "../organigramma.utils";

export enum StructuresSelectionObject {
  Azienda = "Azienda",
  Struttura = "Struttura",
  UtenteStruttura = "UtenteStruttura",
  DataRiferimento = "DataRiferimento",
  DataOrganigrammaMode = "DataOrganigrammaMode",
}

export interface StructuresSelectionValues {
  azienda: Azienda;
  struttura: Struttura;
  utenteStruttura: UtenteStruttura;
  dataRiferimento: Date;
  changed: StructuresSelectionObject;
  dataOrganigrammaMode: DataOrganigrammaMode;
}

@Component({
  selector: "lib-structures",
  templateUrl: "./structures.component.html",
  styleUrls: ["./structures.component.scss"],
  standalone: false,
})
export class StructuresComponent implements OnInit {
  public _azienda: Azienda;
  public aziendaSelezionata: Azienda;
  public strutturaSelezionata: Struttura;
  public utenteStrutturaSelezionato: UtenteStruttura;
  public it = LOCAL_IT;
  private _showCalendar: boolean = false;
  public dataRiferimento: Date;
  public _rolesToFilter: string[];
  public _showPool: boolean = true;
  public _moduliRuoli: MODULI_RUOLO[];
  public visualizzazioneOrganigrammaAttuale = signal(true);
  public maxDate = new Date();

  public selectButtonItemsDataOrganigrammaMode: any[] = [
    {
      id: DataOrganigrammaMode.NOW,
      label: "Attuale",
    },
    {
      id: DataOrganigrammaMode.CHOOSE_DATE,
      label: "Storico",
    },
  ];
  public selectedButtonItemDataOrganigrammaMode: any = this.selectButtonItemsDataOrganigrammaMode[0];

  public onSelectButtonItemDataOrganigrammaModeSelection(event: any) {
    if (event.option.id === DataOrganigrammaMode.NOW) {
      this.dataRiferimento = null;
      this.visualizzazioneOrganigrammaAttuale.set(true);
    } else {
      this.dataRiferimento = new Date();
      this.maxDate = this.dataRiferimento;
      this.selectionEmit(this.dataRiferimento, StructuresSelectionObject.DataRiferimento);
      this.visualizzazioneOrganigrammaAttuale.set(false);
    }
    this.selectionEmit(DataOrganigrammaMode.NOW, StructuresSelectionObject.DataOrganigrammaMode);
  }

  @Input() filterPerAbilitazioni: Abilitazione[];

  @Input() set filterByRoles(value: string[]) {
    if (value) {
      this._rolesToFilter = value;
    }
  }

  @Input() set showPool(value: boolean) {
    this._showPool = !!value;
  }

  @Input() set moduliRuoli(value: MODULI_RUOLO[]) {
    if (value) {
      this._moduliRuoli = value;
    }
  }

  // setta l'azienda e carica i dati iniziali.
  // ATTENZIONE: se il caricamento dei dati dev'essere fatto in un particolare momento, anche il passaggio dell'azienda in input va fatto in quel momento
  @Input() set azienda(value: Azienda) {
    if (value) {
      this._azienda = value;
    }
  }

  @Input() set showCalendar(value: boolean) {
    this._showCalendar = !!value;
  }

  get showCalendar(): boolean {
    return this._showCalendar;
  }

  @Output("selectionEmitter") selectionEmitter: EventEmitter<StructuresSelectionValues> = new EventEmitter();

  constructor() {}

  ngOnInit() {
    this.selectionEmit(DataOrganigrammaMode.NOW, StructuresSelectionObject.DataOrganigrammaMode);
  }

  public selectionEmit(value: Azienda | Struttura | UtenteStruttura | Date | DataOrganigrammaMode, objectChanged: string) {
    const changedEntity: StructuresSelectionObject = StructuresSelectionObject[objectChanged];

    switch (changedEntity) {
      case StructuresSelectionObject.Azienda:
        this.aziendaSelezionata = value as Azienda;
        break;
      case StructuresSelectionObject.Struttura:
        this.strutturaSelezionata = value as Struttura;
        break;
      case StructuresSelectionObject.UtenteStruttura:
        this.utenteStrutturaSelezionato = value as UtenteStruttura;
        break;
      case StructuresSelectionObject.DataRiferimento:
        this.dataRiferimento = value as Date;
        break;
    }

    if (this.showCalendar || changedEntity !== StructuresSelectionObject.DataRiferimento) {
      this.selectionEmitter.emit({
        changed: changedEntity,
        azienda: this.aziendaSelezionata,
        struttura: this.strutturaSelezionata,
        dataRiferimento: this.dataRiferimento,
        utenteStruttura: this.utenteStrutturaSelezionato,
        dataOrganigrammaMode: this.selectedButtonItemDataOrganigrammaMode.id,
      });
    }
  }
}
