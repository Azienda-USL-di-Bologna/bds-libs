import { AttachmentsBoxConfig } from "../attachments-box/attachments-box-config";

export class PreviewConfig {
  private _showClosePanel: boolean;
  private _showDatiDiFlusso: boolean;
  private _showDatiDocumento: boolean;
  private _showApriDocumentoButton: boolean;
  private _showVersamenti: boolean = true;
  private _attachmentsBoxConfig: AttachmentsBoxConfig;

  get showClosePanel() {
    return this._showClosePanel;
  }
  set showClosePanel(showClosePanel: boolean) {
    this._showClosePanel = showClosePanel;
  }
  get showDatiDiFlusso() {
    return this._showDatiDiFlusso;
  }
  set showDatiDiFlusso(showDatiDiFlusso: boolean) {
    this._showDatiDiFlusso = showDatiDiFlusso;
  }
  get showDatiDocumento() {
    return this._showDatiDocumento;
  }
  set showDatiDocumento(showDatiDocumento: boolean) {
    this._showDatiDocumento = showDatiDocumento;
  }
  get attachmentsBoxConfig() {
    return this._attachmentsBoxConfig;
  }
  set attachmentsBoxConfig(attachmentsBoxConfig: AttachmentsBoxConfig) {
    this._attachmentsBoxConfig = attachmentsBoxConfig;
  }
  get showApriDocumentoButton() {
    return this._showApriDocumentoButton;
  }
  set showApriDocumentoButton(showApriDocumentoButton: boolean) {
    this._showApriDocumentoButton = showApriDocumentoButton;
  }
  get showVersamenti() {
    return this._showVersamenti;
  }
  set showVersamenti(showVersamenti: boolean) {
    this._showVersamenti = showVersamenti;
  }
}
