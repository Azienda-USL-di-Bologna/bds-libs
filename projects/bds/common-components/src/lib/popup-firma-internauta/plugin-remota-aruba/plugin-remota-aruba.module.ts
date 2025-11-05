import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { PrimengModule } from "../../primeng.module";
import { PluginRemotaArubaComponent } from "./plugin-remota-aruba.component";

@NgModule({
  imports: [CommonModule, PrimengModule, FormsModule, ReactiveFormsModule],
  exports: [PluginRemotaArubaComponent],
  declarations: [PluginRemotaArubaComponent],
  providers: [],
})
export class PluginRemotaArubaModule {}
