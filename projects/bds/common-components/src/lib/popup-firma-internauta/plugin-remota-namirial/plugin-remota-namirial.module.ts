import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { PrimengModule } from "../../primeng.module";
import { PluginRemotaNamirialComponent } from "./plugin-remota-namirial.component";

@NgModule({
  imports: [CommonModule, PrimengModule, FormsModule, ReactiveFormsModule],
  exports: [PluginRemotaNamirialComponent],
  declarations: [PluginRemotaNamirialComponent],
  providers: [],
})
export class PluginRemotaNamirialModule {}
