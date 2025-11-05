import { NgModule } from "@angular/core";
import { AmministrazioneMessaggiComponent } from "../lib/messaggero/amministrazione-messaggi/amministrazione-messaggi.component";
import { PopupMessaggiComponent } from "./messaggero/popup-messaggi/popup-messaggi.component";
import { PopupMessaggiService } from "./messaggero/popup-messaggi/popup-messaggi.service";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";

// other utilities
import { CommonModule } from "@angular/common";
import { DatePipe } from "@angular/common";
import { SanitizeHtmlPipe } from "./sanitize-html-pipe";
import { StructuresTreeComponent } from "./organigramma/structures-tree/structures-tree.component";
import { StructureDetailComponent } from "./organigramma/structure-detail/structure-detail.component";
import { UsersTableComponent } from "./organigramma/users-table/users-table.component";
import { UsersAutocompleteComponent } from "./organigramma/users-autocomplete/users-autocomplete.component";
import { StructuresAutocompleteComponent } from "./organigramma/structures-autocomplete/structures-autocomplete.component";
import { StructuresConnectedToPoolComponent } from "./organigramma/structures-connected-to-pool/structures-connected-to-pool.component";
import { PoolsConnectedToStructureComponent } from "./organigramma/pools-connected-to-structure/pools-connected-to-structure.component";
import { OrganigrammaComponent } from "./organigramma/organigramma.component";
import { AziendeAutocompleteComponent } from "./organigramma/aziende-autocomplete/aziende-autocomplete.component";
import { DetailForRubricaComponent } from "./organigramma/detail-for-rubrica/detail-for-rubrica.component";
import { PageNotFoundComponent } from "./page-not-found/page-not-found.component";
import { StructuresComponent } from "./organigramma/structures/structures.component";
import { LogViewerComponent } from "./log-viewer/log-viewer.component";

import { BdsMenuComponent } from "./bds-menu/bds-menu.component";
import { SubmenusComponent } from "./bds-menu/submenus/submenus.component";

// Angular material
import { MatButtonModule } from "@angular/material/button";
import { MatButtonToggleModule } from "@angular/material/button-toggle";
import { MatIconModule } from "@angular/material/icon";
import { MatMenuModule } from "@angular/material/menu";

import { ArchivioRicercaComponent } from "./archivio-ricerca/archivio-ricerca.component";
import { PrimengModule } from "./primeng.module";
import { SelectModule } from "primeng/select";
import { NoteVersamentoComponent } from "./note-versamento/note-versamento.component";
import { MasterjobsUtilsService } from "./masterjobs/masterjobs-utils.service";
import { CustomCalendarComponent } from "./custom-calendar/custom-calendar.component";
import { NgxExtendedPdfViewerModule } from "ngx-extended-pdf-viewer";
@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PrimengModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatIconModule,
    MatMenuModule,
    SelectModule,
    NgxExtendedPdfViewerModule,
  ],
  declarations: [
    AmministrazioneMessaggiComponent,
    PopupMessaggiComponent,
    SanitizeHtmlPipe,
    StructuresTreeComponent,
    StructureDetailComponent,
    UsersTableComponent,
    UsersAutocompleteComponent,
    StructuresAutocompleteComponent,
    OrganigrammaComponent,
    AziendeAutocompleteComponent,
    DetailForRubricaComponent,
    PageNotFoundComponent,
    StructuresComponent,
    LogViewerComponent,
    BdsMenuComponent,
    SubmenusComponent,
    StructuresConnectedToPoolComponent,
    PoolsConnectedToStructureComponent,
    ArchivioRicercaComponent,
    NoteVersamentoComponent,
    CustomCalendarComponent,
  ],
  exports: [
    AmministrazioneMessaggiComponent,
    PopupMessaggiComponent,
    OrganigrammaComponent,
    StructureDetailComponent,
    StructuresAutocompleteComponent,
    StructuresTreeComponent,
    StructuresComponent,
    UsersAutocompleteComponent,
    UsersTableComponent,
    AziendeAutocompleteComponent,
    DetailForRubricaComponent,
    LogViewerComponent,
    BdsMenuComponent,
    SubmenusComponent,
    StructuresConnectedToPoolComponent,
    PoolsConnectedToStructureComponent,
    ArchivioRicercaComponent,
    NoteVersamentoComponent,
    NgxExtendedPdfViewerModule,
    CustomCalendarComponent,
  ],
  providers: [DatePipe, PopupMessaggiService, MasterjobsUtilsService],
})
export class CommonComponentsModule {}
