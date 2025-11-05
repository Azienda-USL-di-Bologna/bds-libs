import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { PrimengModule } from "../primeng.module";
import { TipComponent } from "./tip.component";
import { CommonComponentsModule } from "../../public_api";
import { FormsModule } from "@angular/forms";
import { ExtendedImportazioneDocumentoService } from "./extended-importazione-documento.service";

@NgModule({
  imports: [CommonModule, PrimengModule, CommonComponentsModule, FormsModule],
  exports: [TipComponent],
  declarations: [TipComponent],
  providers: [ExtendedImportazioneDocumentoService],
})
export class TipModule {}
