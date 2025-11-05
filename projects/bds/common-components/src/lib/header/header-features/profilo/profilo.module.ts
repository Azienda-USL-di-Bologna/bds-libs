import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { PrimengModule } from "../../../primeng.module";
import { ImpostazioniFirmaModule } from "../impostazioni-firma/impostazioni-firma.module";
import { SmartWorkingModule } from "../smart-working/smart-working.module";
import { ProfiloComponent } from "./profilo.component";
import { InputNumberModule } from "primeng/inputnumber";

@NgModule({
  imports: [CommonModule, FormsModule, PrimengModule, ImpostazioniFirmaModule, SmartWorkingModule, InputNumberModule],
  declarations: [ProfiloComponent],
  exports: [ProfiloComponent],
  providers: [],
})
export class ProfiloModule {}
