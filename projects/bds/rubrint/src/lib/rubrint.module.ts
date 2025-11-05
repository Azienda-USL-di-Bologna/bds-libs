import { NgModule } from "@angular/core";
import { RubricaComponent } from "../lib/rubrica/rubrica.component";
import { PrimeNgModule } from "./primeng.module";
import { CommonComponentsModule } from "@bds/common-components";
import { CommonModule } from "@angular/common";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { RouterModule } from "@angular/router";
import { ContactsListFiltersComponent } from "./rubrica/contacts-list-filters/contacts-list-filters.component";
import { ContactsEstemporaneiEditComponent } from "./rubrica/contacts-selected-estemporanei-edit/contacts-estemporanei-edit.component";
import { ContactsSelectedComponent } from "./rubrica/contacts-selected/contacts-selected.component";
import { RubricaToolbarComponent } from "../lib/rubrica/toolbar/toolbar.component";
import { ContactImportedCsv } from "./rubrica/contacts-imported-csv/contacts-imported-csv.component";
import { ContactsSelectedTableComponent } from "./rubrica/contacts-selected/contacts-selected-table/contacts-selected-table.component";
import { GroupModifyContactsComponent } from "./rubrica/contacts-selected/group-modify-contacts/group-modify-contacts.component";
import { ContactSelectionComponent } from "./rubrica/contact-selection/contact-selection.component";
import { ContactDetailStart } from "./rubrica/contact-detail-start/contact-detail-start.component";
import { GroupEditingComponent } from "./rubrica/group-editing/group-editing.component";
import { ContactEditingComponent } from "./rubrica/contact-editing/contact-editing.component";
import { ContactReadonlyComponent } from "./rubrica/contact-readonly/contact-readonly.component";
import { ContactDetailMergingComponent } from "./rubrica/contact-detail-merging/contact-detail-merging.component";
import { ContactsMergingComponent } from "./rubrica/contacts-merging/contacts-merging.component";
import { ContactDetailDisabledComponent } from "./rubrica/contact-detail-disabled/contact-detail-disabled.component";
import { CanDeactivateContactEditingGuard } from "./rubrica/contact-editing/can-deactivate-contact-editing.guard";
import { CanDeactivateGroupEditingGuard } from "./rubrica/group-editing/can-deactivate-group-editing.guard";
import { CustomContactService } from "./rubrica/services/custom-contact.service";
import { ContactListService } from "./rubrica/contacts-list-filters/contacts-list.service";
import { PermessiContattoService } from "./rubrica/services/permessi-contatto.service";
import { ProgressSpinnerModule } from "primeng/progressspinner";

@NgModule({
    declarations: [
        RubricaComponent,
        ContactsListFiltersComponent,
        ContactsEstemporaneiEditComponent,
        ContactsSelectedComponent,
        RubricaToolbarComponent,
        ContactImportedCsv,
        ContactsSelectedTableComponent,
        GroupModifyContactsComponent,
        ContactSelectionComponent,
        ContactDetailStart,
        GroupEditingComponent,
        ContactEditingComponent,
        ContactReadonlyComponent,
        ContactsMergingComponent,
        ContactDetailMergingComponent,
        ContactDetailDisabledComponent,
    ],
    imports: [
        PrimeNgModule,
        CommonModule,
        RouterModule,
        FormsModule,
        ReactiveFormsModule,
        CommonComponentsModule,
        ProgressSpinnerModule,
    ],
    exports: [
        RubricaComponent,
        ContactsListFiltersComponent,
        ContactsEstemporaneiEditComponent,
        ContactsSelectedComponent,
        RubricaToolbarComponent,
        ContactImportedCsv,
        ContactsSelectedTableComponent,
        GroupModifyContactsComponent,
        ContactSelectionComponent,
        ContactDetailStart,
        GroupEditingComponent,
        ContactEditingComponent,
        ContactReadonlyComponent,
    ],
    providers: [
        CanDeactivateGroupEditingGuard,
        CanDeactivateContactEditingGuard,
        CustomContactService,
        ContactListService,
        PermessiContattoService,
    ]
})
export class RubrintModule {}
