import { NgModule } from "@angular/core";
import { ButtonModule } from "primeng/button";
import { ToolbarModule } from "primeng/toolbar";
import { DialogModule } from "primeng/dialog";
import { DialogService } from "primeng/dynamicdialog";
import { ToastModule } from "primeng/toast";
import { MessageService } from "primeng/api";
import { AutoCompleteModule } from "primeng/autocomplete";
import { TableModule } from "primeng/table";
import { FileUploadModule } from "primeng/fileupload";
import { TooltipModule } from "primeng/tooltip";
import { CheckboxModule } from "primeng/checkbox";
import { ConfirmDialogModule } from "primeng/confirmdialog";
import { SelectModule } from "primeng/select";
import { MenuModule } from "primeng/menu";
import { SplitterModule } from "primeng/splitter";
import { ProgressBar } from "primeng/progressbar";
import { RadioButtonModule } from "primeng/radiobutton";
import { MessageModule } from 'primeng/message';

@NgModule({
  declarations: [],
  imports: [
    ButtonModule,
    ToastModule,
    DialogModule,
    ToolbarModule,
    AutoCompleteModule,
    TableModule,
    FileUploadModule,
    TooltipModule,
    CheckboxModule,
    MenuModule,
    ConfirmDialogModule,
    SelectModule,
    SplitterModule,
    ProgressBar,
    RadioButtonModule,
    MessageModule
  ],
  exports: [
    ButtonModule,
    ToastModule,
    DialogModule,
    ToolbarModule,
    AutoCompleteModule,
    TableModule,
    FileUploadModule,
    TooltipModule,
    CheckboxModule,
    MenuModule,
    ConfirmDialogModule,
    SelectModule,
    SplitterModule,
    ProgressBar,
    RadioButtonModule,
    MessageModule
  ],
  providers: [MessageService, DialogService],
})
export class PrimeNgModule {}
