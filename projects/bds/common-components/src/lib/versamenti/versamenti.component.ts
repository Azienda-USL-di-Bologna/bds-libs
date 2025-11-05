import { Component, Input, OnDestroy } from "@angular/core";
import { Doc, DocService, StatoVersamento, Versamento, VersamentoService } from "@bds/internauta-model";
import { FilterDefinition, FiltersAndSorts, FILTER_TYPES, PagingConf, SortDefinition, SORT_MODES } from "@bds/next-sdr";
import { MenuItem, MessageService } from "primeng/api";
import { Subscription } from "rxjs";
import { AttachmentsBoxConfig } from "../attachments-box/attachments-box-config";
import { VersamentoExtended } from "./versamentoExtended";
import { CommonModule } from "@angular/common";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { PrimengModule } from "../primeng.module";
import { AttachmentsBoxComponent } from "../attachments-box/attachments-box.component";
import { CommonToolsModule } from "@bds/common-tools";

@Component({
  selector: "versamenti",
  templateUrl: "./versamenti.component.html",
  styleUrls: ["./versamenti.component.scss"],
  imports: [CommonModule, FormsModule, ReactiveFormsModule, PrimengModule, AttachmentsBoxComponent, CommonToolsModule],
  providers: [VersamentoService],
})
export class VersamentiComponent implements OnDestroy {
  private subscriptions: Subscription[] = [];
  private pageConfNoLimit: PagingConf = { conf: { page: 0, size: 999999 }, mode: "PAGE_NO_COUNT" };
  public doc: Doc;
  public expandedRows: { [s: string]: boolean } = {};

  @Input() set idDoc(idDoc: number) {
    this.loadDoc(idDoc);
    this.loadVersamenti(idDoc);
  }

  public versamenti: VersamentoExtended[];
  public attachmentsBoxConfig: AttachmentsBoxConfig;
  public isForzabile: boolean = false;
  public isRitentabile: boolean = false;
  public statoVersamentoEnum = StatoVersamento;
  public downloadOptions: MenuItem[] = [];

  constructor(
    private versamentoService: VersamentoService,
    private docService: DocService,
    private messageService: MessageService
  ) {
    this.attachmentsBoxConfig = new AttachmentsBoxConfig();
    this.attachmentsBoxConfig.showInfoVersamentoColumn = true;
    this.attachmentsBoxConfig.showHeader = true;
  }

  private loadDoc(idDoc: number) {
    this.docService.getByIdHttpCall(idDoc).subscribe((doc: Doc) => (this.doc = doc));
  }

  private loadVersamenti(idDoc: number): void {
    const projection: string = "VersamentoWithVersamentoAllegatoList"; // versamenti con versamentiallegati con allegati?
    const initialFiltersAndSorts = new FiltersAndSorts();
    initialFiltersAndSorts.addFilter(new FilterDefinition("idDoc.id", FILTER_TYPES.not_string.equals, idDoc));
    initialFiltersAndSorts.addSort(new SortDefinition("data", SORT_MODES.desc));
    const scope = this;
    this.subscriptions.push(
      this.versamentoService.getData(projection, initialFiltersAndSorts, null, this.pageConfNoLimit).subscribe({
        next(res) {
          if (res) {
            console.log(res);
            scope.versamenti = res.results;
            scope.versamenti.forEach((v) => {
              if (v.codiceErrore) {
                v.erroreVisualizzazione = v.codiceErrore + ": " + v.descrizioneErrore;
              }
            });

            scope.setForzaAndRitentaBooleans();
          }
        },
        error(err) {
          console.log("errore", err);
        },
      })
    );
  }

  /**
   * Metodo che si occupa di settare opportunamente i booleani isForzabile e isRitentabile
   * sulla base dei quali si vedranno o meno i rispettivi bottoni.
   * Ricordando che anche gli errori forzabili da concordare sono forzabili
   */
  private setForzaAndRitentaBooleans() {
    this.isForzabile = false;
    this.isRitentabile = false;
    if (this.versamenti.length > 0) {
      // Sia mai che per ordinamenti vari (che ora non ci sono), l'elemento zero non sia l'ultimo versamento vado a prendermelo con un controllo:
      const ultimoVersamento: VersamentoExtended = this.versamenti.reduce((prev, current) => {
        return prev.data > current.data ? prev : current;
      });

      if (ultimoVersamento.stato === StatoVersamento.ERRORE_RITENTABILE) {
        this.isRitentabile = true;
      }

      this.isForzabile = ultimoVersamento.forzabile || ultimoVersamento.forzabileConcordato;
    }
  }

  /**
   * Metodo chiamato dall'html quando l'utente clicca sui bottoni di forzatura o ritanta versamento.
   * @param nuovoStatoVersamento
   */
  public forzaRitentaVersamento(nuovoStatoVersamento: StatoVersamento): void {
    const docToUpdate = new Doc();
    docToUpdate.id = this.doc.id;
    docToUpdate.version = this.doc.version;
    docToUpdate.statoVersamento = nuovoStatoVersamento;
    this.subscriptions.push(
      this.docService.patchHttpCall(docToUpdate, this.doc.id).subscribe(
        (doc: Doc) => {
          this.doc.version = doc.version;
          this.messageService.add({
            severity: "success",
            key: "versamentiToast",
            summary: "Versamento",
            detail: `La richiesta di versamento è stata impostata con successo`,
          });
        },
        (err) => {
          this.messageService.add({
            severity: "error",
            key: "versamentiToast",
            summary: "Attenzione",
            detail: `Qualcosa è andato storto, riprovare dopo aver aggiornato la pagina. Se il problema persiste contattare babelcare.`,
          });
        }
      )
    );
  }

  /**
   *
   * @param rapportoVersamento
   * Funzione che scarica il rapporto di versamento, se c'è
   *
   */
  public downloadRapportoVersamento(versamento: Versamento, metadatiScaricabili: string): void {
    if (metadatiScaricabili === "METADATI_VERSATI") {
      const blob = new Blob([versamento.metadatiVersati], { type: "application/xml" });
      const url = window.URL.createObjectURL(blob);
      const fileLink = document.createElement("a");
      fileLink.download = "xml_versato_del_" + versamento.data + ".xml";
      fileLink.href = url;
      fileLink.click();
      fileLink.remove();
    } else if (metadatiScaricabili === "ESITO_VERSAMENTO") {
      const blob = new Blob([versamento.rapporto], { type: "application/xml" });
      const url = window.URL.createObjectURL(blob);
      const fileLink = document.createElement("a");
      fileLink.download = "esito_versamento_del_" + versamento.data + ".xml";
      fileLink.href = url;
      fileLink.click();
      fileLink.remove();
    }
  }

  public buildMenuOptions(v: Versamento): void {
    this.downloadOptions = [];
    if (v.rapporto) {
      this.downloadOptions.push({
        label: "Esito Versamento",
        command: (a: any) => this.downloadRapportoVersamento(v, "ESITO_VERSAMENTO"),
      });
    }
    if (v.metadatiVersati) {
      this.downloadOptions.push({
        label: "Metadati Versati",
        command: (a: any) => this.downloadRapportoVersamento(v, "METADATI_VERSATI"),
      });
    }
  }

  public ngOnDestroy(): void {
    if (this.subscriptions) {
      this.subscriptions.forEach((s) => s.unsubscribe());
    }
    this.subscriptions = [];
  }
}
