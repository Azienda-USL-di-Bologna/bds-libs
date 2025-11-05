import { AttachmentViewerComponent } from "./../attachment-viewer/attachment-viewer.component";
import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { PreviewComponent } from "./preview.component";
import { PrimengModule } from "../primeng.module";

import { PreviewService } from "./preview.service";
import { AttachmentsBoxComponent } from "../attachments-box/attachments-box.component";
import { PopupFirmaInternautaComponent } from "../popup-firma-internauta/popup-firma-internauta.component";
import { VersamentiComponent } from "../versamenti/versamenti.component";

@NgModule({
  imports: [
    CommonModule,
    AttachmentsBoxComponent,
    AttachmentViewerComponent,
    VersamentiComponent,
    PrimengModule,
    PopupFirmaInternautaComponent,
  ],
  exports: [PreviewComponent],
  declarations: [PreviewComponent],
  providers: [PreviewService],
})
export class PreviewModule {}
