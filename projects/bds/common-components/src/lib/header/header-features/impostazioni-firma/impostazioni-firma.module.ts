import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { PrimengModule } from "../../../primeng.module";
import { ImpostazioniFirmaComponent } from "./impostazioni-firma.component";
import { ScrollingModule } from "@angular/cdk/scrolling";
import { AutoCompleteModule } from "primeng/autocomplete";

@NgModule({
  imports: [CommonModule, FormsModule, PrimengModule, ScrollingModule, AutoCompleteModule, ScrollingModule],
  declarations: [ImpostazioniFirmaComponent],
  exports: [ImpostazioniFirmaComponent, AutoCompleteModule],
  providers: [],
})
export class ImpostazioniFirmaModule {}
