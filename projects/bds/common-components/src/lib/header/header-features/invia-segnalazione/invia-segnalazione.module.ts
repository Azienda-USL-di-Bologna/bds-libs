import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { EditorModule } from "primeng/editor";
import { PrimengModule } from "../../../primeng.module";
import { InviaSegnalazioneComponent } from "./invia-segnalazione.component";

@NgModule({
  imports: [CommonModule, FormsModule, ReactiveFormsModule, PrimengModule, EditorModule],
  declarations: [InviaSegnalazioneComponent],
  exports: [InviaSegnalazioneComponent],
  providers: [],
})
export class InviaSegnalazioneModule {}
