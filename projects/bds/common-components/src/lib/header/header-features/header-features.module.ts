import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { PrimengModule } from "../../primeng.module";
import { CambioUtenteModule } from "./cambio-utente/cambio-utente.module";
import { HeaderFeaturesComponent } from "./header-features.component";
import { InviaSegnalazioneModule } from "./invia-segnalazione/invia-segnalazione.module";
import { ProfiloModule } from "./profilo/profilo.module";
import { ThemeSwitcher } from "./themeswitcher";

@NgModule({
  imports: [CommonModule, FormsModule, PrimengModule, InviaSegnalazioneModule, CambioUtenteModule, ProfiloModule, ThemeSwitcher],
  declarations: [HeaderFeaturesComponent],
  exports: [HeaderFeaturesComponent],
  providers: [],
})
export class HeaderFeaturesModule {}
