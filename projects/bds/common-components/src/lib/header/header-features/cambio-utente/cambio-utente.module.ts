import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { PrimengModule } from "../../../primeng.module";
import { CambioUtenteComponent } from "./cambio-utente.component";

@NgModule({
  imports: [CommonModule, FormsModule, PrimengModule],
  declarations: [CambioUtenteComponent],
  exports: [CambioUtenteComponent],
  providers: [],
})
export class CambioUtenteModule {}
