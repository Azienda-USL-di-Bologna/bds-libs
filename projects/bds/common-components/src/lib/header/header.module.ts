// Angular modules
import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";

// CommonComponents modules
import { PrimengModule } from "../primeng.module";
import { HeaderFeaturesModule } from "./header-features/header-features.module";

// Components
import { HeaderComponent } from "./header.component";

@NgModule({
  imports: [CommonModule, FormsModule, ReactiveFormsModule, PrimengModule, HeaderFeaturesModule],
  exports: [HeaderComponent],
  declarations: [HeaderComponent],
  providers: [],
})
export class HeaderModule {}
