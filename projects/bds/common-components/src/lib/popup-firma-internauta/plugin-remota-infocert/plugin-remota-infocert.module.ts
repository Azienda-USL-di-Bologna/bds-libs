import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { PrimengModule } from "../../primeng.module";
import { PluginRemotaInfocertComponent } from "./plugin-remota-infocert.component";

@NgModule({
  imports: [CommonModule, PrimengModule, FormsModule, ReactiveFormsModule],
  exports: [PluginRemotaInfocertComponent],
  declarations: [PluginRemotaInfocertComponent],
  providers: [],
})
export class PluginRemotaInfocertModule {}
