import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { PrimengModule } from "../../../primeng.module";
import { SmartWorkingComponent } from "./smart-working.component";

@NgModule({
  imports: [CommonModule, FormsModule, PrimengModule],
  declarations: [SmartWorkingComponent],
  exports: [SmartWorkingComponent],
  providers: [],
})
export class SmartWorkingModule {}
