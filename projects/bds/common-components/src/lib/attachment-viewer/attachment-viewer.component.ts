import { Component, input, signal, effect, inject, output } from "@angular/core";
import { NgxExtendedPdfViewerModule } from "ngx-extended-pdf-viewer";
import { TipoDettaglioAllegato } from "@bds/internauta-model";
import { AttachmentsBoxService } from "../attachments-box/attachments.service";
import { Attachment } from "../attachments-box/attachment";

@Component({
  selector: "attachment-viewer",
  standalone: true,
  imports: [NgxExtendedPdfViewerModule],
  providers: [AttachmentsBoxService], // Potrebbe essere fornito a livello superiore
  template: `
    @if (loading()) {
    <p>Caricamento anteprima...</p>
    } @else if (pdfSource()) {
    <ngx-extended-pdf-viewer
      [src]="pdfSource()"
      [customToolbar]="additionalButtons"
    >
    </ngx-extended-pdf-viewer>

    <ng-template #additionalButtons>
      <div id="toolbarViewer">
        <div id="toolbarViewerLeft">
          <pdf-toggle-sidebar></pdf-toggle-sidebar>
          <div class="toolbarButtonSpacer"></div>
          <pdf-paging-area></pdf-paging-area>
        </div>
        <pdf-zoom-toolbar></pdf-zoom-toolbar>
        <div id="toolbarViewerRight">
          <pdf-presentation-mode></pdf-presentation-mode>
          <pdf-print></pdf-print>
          <pdf-download></pdf-download>
          <div class="verticalToolbarSeparator hiddenSmallView"></div>
          <pdf-toggle-secondary-toolbar></pdf-toggle-secondary-toolbar>
        </div>
      </div>
    </ng-template>
    } @else {
    <p>Selezionare un allegato per visualizzare l'anteprima.</p>
    }
  `,
  styles: `
    :host ::ng-deep {
      ngx-extended-pdf-viewer {

        button:focus,
        a:focus,
        input:focus,
        select:focus {
          outline: none;
          border: 0 !important;
        }

        #outerContainer #mainContainer .visibleMediumView {
          display: flex !important;
        }

        #toolbarViewerRight {
          height: 34.5px;
        }
      }
    } 
  `,
})
export class AttachmentViewerComponent {
  private attachmentsBoxService = inject(AttachmentsBoxService);

  // Input che riceve l'allegato dal contenitore
  public selectedAttachmentData = input<{ attachment: Attachment; detailType: TipoDettaglioAllegato } | null>(null);
  public idAttachmentVersionChanged = output<number>();

  // Stato interno per il blob del PDF
  pdfSource = signal<any>(null);
  loading = signal(false);

  constructor() {
    effect(() => {
      const data = this.selectedAttachmentData();
      if (data) {
        this.loading.set(true);
        this.pdfSource.set(null);
        this.attachmentsBoxService.downloadAttachment(data.attachment, data.detailType).subscribe((blob) => {
          this.pdfSource.set(blob);
          this.loading.set(false);
          this.idAttachmentVersionChanged.emit(data.attachment.id);
        });
      } else {
        this.pdfSource.set(null);
      }
    });
  }
}
