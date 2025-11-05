export class AttachmentsBoxConfig {
  // Cosa mostrare
  private _showCaptionTable: boolean = false;
  private _showGlobalSearch: boolean = false;
  private _showAddAttachment: boolean = false;
  private _showMassiveFunctions: boolean = false;
  private _showHeader: boolean = false;
  private _showColumnFilter: boolean = false;
  private _showReorder: boolean = false;
  private _showRowSelection: boolean = false;
  private _showSignedStatusColumn: boolean = false;
  private _showSignatoriesInfoColumn: boolean = false;
  private _showVisibilityInfoColumn: boolean = false;
  private _showInfoVersamentoColumn: boolean = false;

  // Funzioni
  private _enableVisibilityChange: boolean = false;
  private _enableSign: boolean = false;
  private _enableSignatoryManagement: boolean = false;
  private _enableDownload: boolean = true;
  private _enableSendingOptions: boolean = false;
  private _enableSetAsMain: boolean = false;
  private _enableExtractAndAttach: boolean = false;
  private _enableDelete: boolean = false;
  private _enableRename: boolean = false;

  // Abilitazioni
  private _mode: AttachmentBoxMode = AttachmentBoxMode.VIEW;

  // Altri parametri
  private _selectionMode: "single" | "multiple" | "checkbox" = "single";

  get selectionMode() {
    return this._selectionMode;
  }
  set selectionMode(selectionMode: "single" | "multiple" | "checkbox") {
    this._selectionMode = selectionMode;
  }

  get showCaptionTable() {
    return this._showCaptionTable;
  }
  set showCaptionTable(value: boolean) {
    this._showCaptionTable = value;
  }

  get showGlobalSearch() {
    return this._showGlobalSearch;
  }
  set showGlobalSearch(value: boolean) {
    this._showGlobalSearch = value;
  }

  get showAddAttachment() {
    return this._showAddAttachment;
  }
  set showAddAttachment(value: boolean) {
    this._showAddAttachment = value;
  }

  get showMassiveFunctions() {
    return this._showMassiveFunctions;
  }
  set showMassiveFunctions(value: boolean) {
    this._showMassiveFunctions = value;
  }

  get showHeader() {
    return this._showHeader;
  }
  set showHeader(value: boolean) {
    this._showHeader = value;
  }

  get showColumnFilter() {
    return this._showColumnFilter;
  }
  set showColumnFilter(value: boolean) {
    this._showColumnFilter = value;
  }

  get showReorder() {
    return this._showReorder;
  }
  set showReorder(value: boolean) {
    this._showReorder = value;
  }

  get showRowSelection() {
    return this._showRowSelection;
  }
  set showRowSelection(value: boolean) {
    this._showRowSelection = value;
  }

  get showSignedStatusColumn() {
    return this._showSignedStatusColumn;
  }
  set showSignedStatusColumn(value: boolean) {
    this._showSignedStatusColumn = value;
  }

  get showSignatoriesInfoColumn() {
    return this._showSignatoriesInfoColumn;
  }
  set showSignatoriesInfoColumn(value: boolean) {
    this._showSignatoriesInfoColumn = value;
  }

  get showVisibilityInfoColumn() {
    return this._showVisibilityInfoColumn;
  }
  set showVisibilityInfoColumn(value: boolean) {
    this._showVisibilityInfoColumn = value;
  }

  get showInfoVersamentoColumn() {
    return this._showInfoVersamentoColumn;
  }
  set showInfoVersamentoColumn(value: boolean) {
    this._showInfoVersamentoColumn = value;
  }

  get mode() {
    return this._mode;
  }
  set mode(value: AttachmentBoxMode) {
    this._mode = value;
  }

  get enableVisibilityChange() {
    return this._enableVisibilityChange;
  }
  set enableVisibilityChange(value: boolean) {
    this._enableVisibilityChange = value;
  }

  get enableSign() {
    return this._enableSign;
  }
  set enableSign(value: boolean) {
    this._enableSign = value;
  }

  get enableSignatoryManagement() {
    return this._enableSignatoryManagement;
  }
  set enableSignatoryManagement(value: boolean) {
    this._enableSignatoryManagement = value;
  }

  get enableDownload() {
    return this._enableDownload;
  }
  set enableDownload(value: boolean) {
    this._enableDownload = value;
  }

  get enableSendingOptions() {
    return this._enableSendingOptions;
  }
  set enableSendingOptions(value: boolean) {
    this._enableSendingOptions = value;
  }

  get enableSetAsMain() {
    return this._enableSetAsMain;
  }
  set enableSetAsMain(value: boolean) {
    this._enableSetAsMain = value;
  }

  get enableExtractAndAttach() {
    return this._enableExtractAndAttach;
  }
  set enableExtractAndAttach(value: boolean) {
    this._enableExtractAndAttach = value;
  }

  get enableDelete() {
    return this._enableDelete;
  }
  set enableDelete(value: boolean) {
    this._enableDelete = value;
  }

  get enableRename() {
    return this._enableRename;
  }
  set enableRename(value: boolean) {
    this._enableRename = value;
  }
}

export enum AttachmentBoxMode {
  EDIT = "EDIT", // Permette di modifcare il principale, firmare o eliminare
  VIEW = "VIEW",
}
