import { Component, OnInit } from "@angular/core";
import { DynamicDialogRef, DynamicDialogConfig } from "primeng/dynamicdialog";
import { MessageService } from "primeng/api";
import { DettaglioContatto, Contatto, DettaglioContattoService } from "@bds/internauta-model";
import { SelectedContact, CustomContactService, ProgressBarEvent } from "../../services/custom-contact.service";
import { Subscription } from "rxjs";
import { FiltersAndSorts, FilterDefinition, FILTER_TYPES } from "@bds/next-sdr";

@Component({
    selector: "group-modify-contacts",
    templateUrl: "./group-modify-contacts.component.html",
    styleUrls: ["./group-modify-contacts.component.scss"],
    standalone: false
})
export class GroupModifyContactsComponent implements OnInit {
  public selectedContact: SelectedContact;
  public detailsFound: DettaglioContatto[];
  private subscriptions: Subscription[] = [];

  constructor(
    public refDialog: DynamicDialogRef,
    public configDialog: DynamicDialogConfig,
    private customContactService: CustomContactService,
    private dettaglioContattoService: DettaglioContattoService,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    this.selectedContact = this.configDialog.data.contact as SelectedContact;
    // console.log("%c GroupEditContactsComponent, contatto ricevuto: ", "background-color:blue; color: white", this.selectedContact);
  }

  handleCompleteMethod(event, contact: Contatto) {
    this.customContactService.manageProgressBar({
      enable: true,
      caller: "SEARCH_DETAIL_FOR_CONTACT_IN_GROUP",
    } as ProgressBarEvent);
    // console.log("handleCompleteMethod", event, " contact: ", contact);
    const projection = "DettaglioContattoWithPlainFields";
    const filtersAndSorts: FiltersAndSorts = new FiltersAndSorts();
    filtersAndSorts.addFilter(new FilterDefinition("descrizione", FILTER_TYPES.string.containsIgnoreCase, event.query));
    filtersAndSorts.addFilter(new FilterDefinition("idContatto", FILTER_TYPES.not_string.equals, contact.id));

    this.dettaglioContattoService.getData(projection, filtersAndSorts, null, null).subscribe((data) => {
      this.customContactService.manageProgressBar({
        enable: false,
        caller: "SEARCH_DETAIL_FOR_CONTACT_IN_GROUP",
      } as ProgressBarEvent);
      if (data && data.results) {
        this.detailsFound = data.results;
      }
    });
  }

  handleOnSelectContact(event, index: number) {
    // console.log("event: ", event);
    // console.log("index", index);
    // console.log("this.selectedContact.contact.contattiDelGruppoListTransient[index]: ", this.selectedContact.contact.contattiDelGruppoListTransient[index]);
    if (event) {
      this.selectedContact.contact.contattiDelGruppoListTransient[index].address = event;
    }
  }

  handleRemoveContact(event, index: number) {
    if (event) {
      if (this.selectedContact.contact.contattiDelGruppoListTransient.length > 2) {
        this.selectedContact.contact.contattiDelGruppoListTransient.splice(index, 1);
      } else {
        this.messageService.add({
          severity: "info",
          summary: "Info",
          detail: "Il gruppo ha raggiunto il numero minimo di contatti",
        });
      }
    }
  }

  handleClose() {
    this.refDialog.close(this.selectedContact);
  }

  ngOnDestroy() {
    this.subscriptions.forEach((subscription) => {
      subscription.unsubscribe();
    });
  }
}
