import { Injectable } from "@angular/core";
import { Apps, SelectionModes, VisualizationRequest } from "../utils/app-constants";
import { A } from "node_modules/@angular/cdk/activedescendant-key-manager.d-DLNLWTtr";

@Injectable({
  providedIn: "root",
})
export class RubricaVisualizerService {
  //blocco 0 rubrica
  private _contactsSelected: boolean = false;

  //blooco 1 toolbar
  private _buttonContainer: boolean = true;
  private _buttonConfermaDestinatari: boolean = false;

  //blocco 2 contacts list filters
  private _filterList: boolean = true;

  //blocco 3 contact detail
  private _soloDestinatariInterni: boolean = false;
  private _editAndDeleteIcons: boolean = true;

  //blocco 4 contacts selected
  private _gruppiDi: boolean = false;
  private _containerContactsSelectedAeCC: boolean = false;
  private _containerContactsSelectedA: boolean = false;
  private _containerContactsSelectedCC: boolean = false;
  private _contactsSelectedAddressType: boolean = false;
  private _divEsterni: boolean = false;

  /**
   * Metodo per inizializzare il servizio nel componente principale. Lo passerò poi ai componenti figli tramite @Input
   */
  init(
    selectionMode: SelectionModes | null | undefined,
    callerApp: Apps | null | undefined,
    visualizationRequests: VisualizationRequest[] | null | undefined
  ) {
    // fallback sicuri
    const safeSelectionMode = selectionMode ?? SelectionModes.OFF;
    const safeCallerApp = callerApp ?? Apps.PICO; // oppure un valore neutro della tua enum
    const safeVisualizationRequests = visualizationRequests ?? [];

    const isPicoOrPec: boolean = safeCallerApp === Apps.PICO || safeCallerApp === Apps.PEC;
    const isDeteOrDeli: boolean = safeCallerApp === Apps.DETE || safeCallerApp === Apps.DELI;

    const gruppiDestinatariInterni: boolean =
      safeVisualizationRequests.includes(VisualizationRequest.DESTINATARI_INTERNI) &&
      safeVisualizationRequests.includes(VisualizationRequest.FILTER_GROUPS);

    // blocco 0
    this.contactsSelected = safeSelectionMode === SelectionModes.DESTINATARI;

    // blocco 1
    this.buttonContainer = !gruppiDestinatariInterni;
    this.buttonConfermaDestinatari = safeSelectionMode === SelectionModes.DESTINATARI;

    // blocco 2
    this.filterList = !safeVisualizationRequests.includes(VisualizationRequest.FILTER_GROUPS);

    // blocco 3
    this.soloDestinatariInterni = safeVisualizationRequests.includes(VisualizationRequest.DESTINATARI_INTERNI);
    this.editAndDeleteIcons = !gruppiDestinatariInterni;

    // blocco 4
    this.gruppiDi = safeVisualizationRequests.includes(VisualizationRequest.FILTER_GROUPS);
    this.containerContactsSelectedAeCC = isPicoOrPec;
    this.containerContactsSelectedA = isDeteOrDeli && !gruppiDestinatariInterni;
    this.containerContactsSelectedCC = isDeteOrDeli && gruppiDestinatariInterni;
    this.contactsSelectedAddressType = isPicoOrPec;
    this.divEsterni = isDeteOrDeli && !safeVisualizationRequests.includes(VisualizationRequest.DESTINATARI_INTERNI);
  }

  //blocco 0
  public get contactsSelected(): boolean {
    return this._contactsSelected;
  }
  public set contactsSelected(value: boolean) {
    this._contactsSelected = value;
  }

  //blocco 1
  public get buttonContainer(): boolean {
    return this._buttonContainer;
  }
  public set buttonContainer(value: boolean) {
    this._buttonContainer = value;
  }
  public get buttonConfermaDestinatari(): boolean {
    return this._buttonConfermaDestinatari;
  }
  public set buttonConfermaDestinatari(value: boolean) {
    this._buttonConfermaDestinatari = value;
  }

  //blocco 2
  public get filterList(): boolean {
    return this._filterList;
  }
  public set filterList(value: boolean) {
    this._filterList = value;
  }

  //blocco 3
  public get soloDestinatariInterni(): boolean {
    return this._soloDestinatariInterni;
  }
  public set soloDestinatariInterni(value: boolean) {
    this._soloDestinatariInterni = value;
  }
  public get editAndDeleteIcons(): boolean {
    return this._editAndDeleteIcons;
  }
  public set editAndDeleteIcons(value: boolean) {
    this._editAndDeleteIcons = value;
  }

  //blocco 4
  public get gruppiDi(): boolean {
    return this._gruppiDi;
  }
  public set gruppiDi(value: boolean) {
    this._gruppiDi = value;
  }
  public get containerContactsSelectedAeCC(): boolean {
    return this._containerContactsSelectedAeCC;
  }
  public set containerContactsSelectedAeCC(value: boolean) {
    this._containerContactsSelectedAeCC = value;
  }
  public get containerContactsSelectedA(): boolean {
    return this._containerContactsSelectedA;
  }
  public set containerContactsSelectedA(value: boolean) {
    this._containerContactsSelectedA = value;
  }
  public get containerContactsSelectedCC(): boolean {
    return this._containerContactsSelectedCC;
  }
  public set containerContactsSelectedCC(value: boolean) {
    this._containerContactsSelectedCC = value;
  }
  public get contactsSelectedAddressType(): boolean {
    return this._contactsSelectedAddressType;
  }
  public set contactsSelectedAddressType(value: boolean) {
    this._contactsSelectedAddressType = value;
  }
  public get divEsterni(): boolean {
    return this._divEsterni;
  }
  public set divEsterni(value: boolean) {
    this._divEsterni = value;
  }
}
