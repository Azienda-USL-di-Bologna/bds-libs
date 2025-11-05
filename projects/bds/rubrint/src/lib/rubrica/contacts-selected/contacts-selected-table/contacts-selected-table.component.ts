import { Component, OnInit, Input, OnDestroy } from "@angular/core";
import { CustomContactService, SelectedContact } from "../../services/custom-contact.service";
import { SelectedContactType, Apps, VisualizationRequest } from "../../utils/app-constants";
import { Subscription } from "rxjs";
import { DialogService } from "primeng/dynamicdialog";
import { MessageService } from "primeng/api";
import { GroupModifyContactsComponent } from "../group-modify-contacts/group-modify-contacts.component";
import { Contatto, ENTITIES_STRUCTURE, ContattoService, GruppiContatti } from "@bds/internauta-model";
import { RubricaVisualizerService } from "../../services/rubrica-visualizer.service";

@Component({
    selector: "contacts-selected-table",
    templateUrl: "./contacts-selected-table.component.html",
    styleUrls: ["./contacts-selected-table.component.scss"],
    standalone: false
})
export class ContactsSelectedTableComponent implements OnInit, OnDestroy {
  private subscriptions: Subscription[] = [];
  public callerApp: Apps = Apps.NONE;
  public visualizationRequest: VisualizationRequest[] = []; //tipo di interfaccia della rubrica che voglio visualizzare
  public visualizationRequestEnum = VisualizationRequest;

  @Input() set type(addressType: SelectedContactType) {
    this._addressType = addressType as SelectedContactType;
    this.selectedContacts = this.customContactService._callerData.selectedContactsLists[this._addressType];
  }

  /** Variabili di cache */
  public _addressType: SelectedContactType;
  public selectedContact: SelectedContact;
  public _selectedContacts: SelectedContact[];

  /** Variabile per la table */
  public cols = [
    {
      field: "descrizione",
      header: "Descrizione",
    },
  ];
  public selectedContacts: SelectedContact[];
  public totalRecords = 1;
  public rowsNumber = 99999;
  public virtualRowHeight: number = 69;
  private estemporaneoMode: boolean;
  public displayErrorGroup: boolean = false;

  constructor(
    public customContactService: CustomContactService,
    public dialogService: DialogService,
    private messageService: MessageService,
    public contactService: ContattoService,
    public rubricaVisualizer: RubricaVisualizerService
  ) {
    this.subscriptions.push(
      this.customContactService.selectedContactEvent.subscribe((selectedContact: SelectedContact) => {
        if (
          selectedContact &&
          selectedContact.contact &&
          this.selectedContact &&
          selectedContact.address.descrizione !== this.selectedContact.address.descrizione
        ) {
          this.selectedContact = null;
        }
      })
    );
    this.subscriptions.push(
      this.customContactService.onSelectContactEvent.subscribe((selectedContact: SelectedContact) => {
        setTimeout(() => {
          if (selectedContact && selectedContact.type === this._addressType) {
            if (!this.selectedContact || this.selectedContact.contact.id != selectedContact.contact.id) {
              this.selectedContact = selectedContact;
              this.groupContactsAreAllMail(this.selectedContact);
            }
          } else {
            this.selectedContact = null;
          }
        }, 0);
      })
    );
    this.subscriptions.push(
      this.customContactService.callerApp.subscribe((app: Apps) => {
        this.callerApp = app;
      })
    );
    this.subscriptions.push(
      this.customContactService.estemporaneoMode.subscribe((isOpened: boolean) => {
        this.estemporaneoMode = isOpened;
      })
    );
    this.subscriptions.push(
      this.customContactService.visualizationRequest.subscribe((visualizationRequest: VisualizationRequest[]) => {
        if (visualizationRequest) {
          this.visualizationRequest = visualizationRequest;
        }
      })
    );
  }

  ngOnInit() {}

  /**
   * Sposto il contatto da A a CC e viceversa a seconda dello stato attuale
   * @param contact
   * @param rowIndex
   */
  public switch(contact: SelectedContact, rowIndex: number): void {
    if (this._addressType === SelectedContactType.A) {
      this.customContactService._callerData.selectedContactsLists[SelectedContactType.CC].push(contact);
    } else if (this._addressType === SelectedContactType.CC) {
      this.customContactService._callerData.selectedContactsLists[SelectedContactType.A].push(contact);
    } else if (this._addressType === SelectedContactType.MITTENTE) {
      this.customContactService._callerData.selectedContactsLists[SelectedContactType.MITTENTE].push(contact);
    }
    this.customContactService._callerData.selectedContactsLists[this._addressType].splice(rowIndex, 1);
  }

  /**
   * Rimuove un contatto dalla lista dei selezionati.
   * @param contact
   * @param rowIndex
   */
  public removeSelectedContact(contact: SelectedContact, rowIndex: number) {
    this.customContactService._callerData.selectedContactsLists[this._addressType].splice(rowIndex, 1);
    const index = this.customContactService.allSelectedContact
      .map((e) => e.address.descrizione)
      .indexOf(contact.address.descrizione);
    if (index > -1) {
      this.customContactService.allSelectedContact.splice(index, 1);
    }
  }

  /**
   * Alla selezione di un SelectedContact voglio che la lista dei contatti si posizioni su quel contatto.
   * E che ne venga aperto il dettaglio.
   */
  public onContactSelection(event: any) {
    // console.log("this.selected contact: ", this.selectedContact);
    if (!!this.selectedContact.contact.id && !this.estemporaneoMode) {
      this.customContactService.manageSelectedContactSelection(this.selectedContact);
    }
    if (!!!this.selectedContact.contact.id) {
      this.messageService.add({
        severity: "warn",
        summary: "Attenzione",
        detail: "Contatto estemporaneo.",
      });
    }
  }
  /**
   *
   * @param contactSelected
   * @param rowIndex
   */
  onEditGroupContacts(contactSelected: SelectedContact, rowIndex: number, isFromPec?: boolean) {
    let header: string = "";
    if (isFromPec) {
      header = "Modifica i contatti del gruppo per questa pec";
    } else {
      header = "Modifica sul documento i contatti del gruppo";
    }
    const ref = this.dialogService.open(GroupModifyContactsComponent, {
      data: {
        contact: contactSelected,
      },
      header: header,
      width: "70%",
      dismissableMask: true,
    });

    ref.onClose.subscribe((res: Contatto) => {
      // console.log("%c Inside ContactsSelectedTableComponent onEditGroupContacts", "background-color:blue; color: white", res);
      if (res) {
        console.log("%c Contatto ricevuto e modificato e: ", "background-color:blue; color: white", res);
      }
    });
  }

  /**
   * Se il gruppo contiene solo contatti mail ritorna true
   */
  public groupContactsAreAllMail(selectedContact: SelectedContact) {
    if (selectedContact && selectedContact.contact.categoria === "GRUPPO" && this.callerApp === "pec") {
      if (
        selectedContact.contact.contattiDelGruppoList.some((elem: GruppiContatti) => elem.idDettaglioContatto.tipo !== "EMAIL")
      ) {
        this.displayErrorGroup = true;
      } else {
        this.displayErrorGroup = false;
      }
    }
  }

  modifyGroup() {
    const header: string = "Modifica sul documento i contatti del gruppo";
    const ref = this.dialogService.open(GroupModifyContactsComponent, {
      data: {
        contact: this.selectedContact,
      },
      header: header,
      width: "70%",
      dismissableMask: true,
    });
    ref.onClose.subscribe((res: Contatto) => {
      // console.log("%c Inside ContactsSelectedTableComponent onEditGroupContacts", "background-color:blue; color: white", res);
      if (res) {
        console.log("%c Contatto ricevuto e modificato e: ", "background-color:blue; color: white", res);
      }
    });
  }

  ngOnDestroy() {
    this.subscriptions.forEach((subscription) => {
      subscription.unsubscribe();
    });
  }
}
