import { Component, Input, OnDestroy } from "@angular/core";
import { ConfirmationService, MessageService } from "primeng/api";
import { Router, ActivatedRoute } from "@angular/router";
import { CategoriaContatto, Contatto } from "@bds/internauta-model";
import { ContactListService } from "../contacts-list-filters/contacts-list.service";
import { Subscription, BehaviorSubject } from "rxjs";
import { CustomContactService, SelectedContact } from "../services/custom-contact.service";
import { SelectionModes, Apps, SelectedContactType, SelectionOperation, VisualizationRequest } from "../utils/app-constants";
import { RubricaVisualizerService } from "../services/rubrica-visualizer.service";

@Component({
  selector: "rubrica-toolbar",
  templateUrl: "./toolbar.component.html",
  styleUrls: ["./toolbar.component.scss"],
  standalone: false,
})
export class RubricaToolbarComponent implements OnDestroy {
  private subscriptions: Subscription[] = [];
  // private selectedContacs: Contatto[];
  public deleteButtonEnable = new BehaviorSubject<boolean>(false);
  public selectionModeActive: SelectionModes = SelectionModes.OFF;
  public callerApp: Apps = Apps.NONE;
  public visualizationRequest: VisualizationRequest[] = [];
  public estemporaneoMode: boolean = false;
  public displayImportaCSV: boolean = false;
  public protocolloDaPec: boolean = false;
  // public descrizioneMittentePrecedente = null;
  //---------------


  constructor(
    private router: Router,
    private confirmationService: ConfirmationService,
    public contactListService: ContactListService,
    public customContactService: CustomContactService,
    private messageService: MessageService,
    private route: ActivatedRoute,
    public rubricaVisualizer: RubricaVisualizerService,
  ) {
    this.subscriptions.push(
      this.customContactService.contactEvent.subscribe((selectedContacs: Contatto[]) => {
        // this.selectedContacs = selectedContacs;
        this.deleteButtonEnable.next(contactListService.isDeleteActive());
      })
    );
    this.subscriptions.push(
      this.customContactService.selectionModeActive.subscribe((selectionModeActive: SelectionModes) => {
        // this.selectedContacs = selectedContacs;
        this.selectionModeActive = selectionModeActive;
        if (this.selectionModeActive === SelectionModes.MITTENTE && customContactService._callerData.mail) {
          this.protocolloDaPec = true;
          if (this.customContactService._callerData.operation === SelectionOperation.NEW_CONTACT) {
            this.addNewContact();
          }
        }
      })
    );
    this.subscriptions.push(
      this.customContactService.callerApp.subscribe((app: Apps) => {
        this.callerApp = app;
      })
    );
    this.subscriptions.push(
      this.customContactService.visualizationRequest.subscribe((visualizationRequest: VisualizationRequest[]) => {
        if (visualizationRequest) {
          this.visualizationRequest = visualizationRequest;
        }
      })
    );
    this.subscriptions.push(
      this.customContactService.estemporaneoMode.subscribe((show: boolean) => {
        this.estemporaneoMode = show;
      })
    );
  }

  /**
   * Evento che scatta quando l'utente clicca il bottone per la cancellazione
   * @param contattoDaEliminare
   */
  public onDeleteContact() {
    const message: string =
      this.contactListService.selectedContacts.length === 1
        ? "Sei sicuro di voler eliminare il contatto?"
        : "Sei sicuro di voler eliminare i contatti selezionati?";
    this.confirmationService.confirm({
      message: message,
      key: "confirmationToolbar",
      header: "Conferma",
      icon: "pi pi-exclamation-triangle",
      accept: () => {
        this.contactListService.deleteContacts();
      },
      reject: () => {},
    });
  }

  public addNewContact() {
    this.router.navigate(["contact-editing", { categoria: CategoriaContatto.ESTERNO }], {
      relativeTo: this.route,
      queryParams: {
        mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal",
        from: this.callerApp,
      },
    });
  }

  public importaCsv() {
    //this.displayImportaCSV=true;
    if (this.callerApp == Apps.PEC) {
      this.displayImportaCSV = true;
    } else {
      this.router.navigate(["rubrica/import-csv"]);
    }
    // this.router.navigate(['import-csv'],
    // {
    //   relativeTo: this.route,
    //   queryParams: {
    //     mode: "normal",
    //     from: this.callerApp
    //   }
    // }
    // );
  }

  public chiudiImportaCSV() {
    this.displayImportaCSV = false;
  }

  public addNewGroup() {
    this.router.navigate(["group-editing", { categoria: CategoriaContatto.GRUPPO }], {
      relativeTo: this.route,
      queryParams: {
        mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal",
        from: this.callerApp,
      },
    });
  }

  public sendSelectedContactsToExternalApp(): void {
    if (!this.customContactService.sendingSelectedContactsToExternalApp) {
      const url = this.router.url;

      if (this.customContactService.allSelectedContact.some((c) => c.contieneErrori)) {
        this.messageService.add({
          severity: "warn",
          summary: "Attenzione",
          detail:
            "Sono presenti dei contatti estemporanei in cui il mezzo non è coerente col recapito. E' necessario correggerli",
        });
      } else if (url.indexOf("editing") > -1 && url.indexOf("selection") > -1) {
        console.log("Can not send selected contacts");
        this.messageService.add({
          severity: "warn",
          summary: "Attenzione",
          detail: "Stai ancora facendo delle modifiche. Annulla o Salva/Conferma per poter proseguire.",
        });
      } else {
        if (
          this.selectionModeActive == SelectionModes.MITTENTE &&
          this.customContactService._callerData.selectedContactsLists["MITTENTE"].length == 0
        ) {
          console.log("nessun mittente selezionato");
          this.messageService.add({
            severity: "warn",
            summary: "Attenzione",
            detail: 'Nessun mittente selezionato. Prima di confermare è necessario selezionarlo con "SCEGLI".',
          });
        } else {
          let gruppiDisomogenei: any[] = this.dammiDescrizioneElementiGruppiConContattiDiAltraAzienda();
          if (gruppiDisomogenei && gruppiDisomogenei.length > 0 && !this.rubricaVisualizer.soloDestinatariInterni) {
            this.mostraAvvisoAndDecidiSeSalvare(gruppiDisomogenei);
          } else {
            this.sendSelectedAndGestisciRisposta();
          }
        }
      }
    }
  }

  private mostraAvvisoAndDecidiSeSalvare(gruppiDisomogenei: any[]) {
    let theMessaggio = this.getMessagggioDiAvvisoGruppi(gruppiDisomogenei);
    this.confirmationService.confirm({
      message: theMessaggio,
      key: "confirmationToolbar",
      header: "Conferma",
      icon: "pi pi-exclamation-triangle",
      accept: () => {
        this.sendSelectedAndGestisciRisposta();
      },
      reject: () => {},
    });
  }

  private getMessagggioDiAvvisoGruppi(gruppiDisomogenei: any[]): string {
    let theMessaggio = `ATTENZIONE: I contatti presenti nei seguenti gruppi 
              appartengono a un'azienda diversa da quella di protocollazione 
              e verranno scartati.<br/>`;
    gruppiDisomogenei.forEach((g) => {
      theMessaggio += "- <b>" + g["nomeGruppo"] + "</b>: ";
      const contatti = g["contattiNonIviabili"];
      let elencoNomi = "";
      contatti.forEach((c) => {
        elencoNomi += (elencoNomi !== "" ? ", " : "") + c;
      });
      theMessaggio += elencoNomi + "<br/>";
    });
    theMessaggio += "Vuoi procedere?";
    return theMessaggio;
  }

  private sendSelectedAndGestisciRisposta() {
    console.log("Sending selected contacts");
    this.customContactService.sendSelectedContactsToExternalApp().subscribe(
      (res) => {
        console.log("Salvataggio ok");
      },
      (err) => {
        const messaggio = `Errore nel salvataggio 
          ${SelectionModes.MITTENTE ? "del mittente" : "dei destinatari"} 
          nel documento `;
        this.messageService.add({
          severity: "error",
          summary: "Attenzione",
          detail: messaggio,
        });
      }
    );
  }

  private dammiDescrizioneElementiGruppiConContattiDiAltraAzienda(): any[] {
    let codiceAziendaProtocollazione = this.customContactService._callerData.codiceAzienda;
    let gruppoDisomogeneo: boolean = false;
    let gruppiNonCompleti = [];
    console.log("controlloUltimoDeiContatti", this.customContactService._callerData);
    console.log("Controlllo", this.customContactService.allSelectedContact);
    this.customContactService.allSelectedContact.forEach((element) => {
      if (element.contact.categoria === "GRUPPO") {
        console.log("element", element);
        let contattiNonIviabili = [];

        /*NB: se non hanno contattiDelGruppoList popolato, probabilmente sono gruppi già presenti all'apertura,
          quindi erano già inseriti puliti nel documento */
        if (element.contact.contattiDelGruppoList) {
          const contactList = element.contact.contattiDelGruppoList;
          contactList.forEach((c) => {
            const contatto = c.idContatto;
            const dettaglioContatto = c.idDettaglioContatto;
            console.log("Contatto", contatto);
            console.log("DettaglioContatto", dettaglioContatto);
            let codiceAzienda = null;
            if (dettaglioContatto.tipo === "UTENTE_STRUTTURA") {
              const utenteStruttura = dettaglioContatto.utenteStruttura;
              const struttutra = utenteStruttura.idStruttura;
              codiceAzienda = struttutra.idAzienda.codice;
            } else if (dettaglioContatto.tipo === "STRUTTURA") {
              /* contatto.idStruttura.fk_idAzienda */
              const struttura = contatto.idStruttura;
              codiceAzienda = struttura.idAzienda.codice;
            }

            if (codiceAzienda && codiceAzienda !== codiceAziendaProtocollazione) {
              console.log("QUESTO NO", contatto.descrizione);
              contattiNonIviabili.push(contatto.descrizione);
            }
          });
        }

        if (contattiNonIviabili.length > 0) {
          const nomeGruppo = element.contact.descrizione;
          const gruppoIncompleto = { nomeGruppo: nomeGruppo, contattiNonIviabili: contattiNonIviabili };
          gruppiNonCompleti.push(gruppoIncompleto);
        }
      }
    });
    return gruppiNonCompleti;
  }

  public onShowRubrica() {
    this.router.navigate(["./"], {
      relativeTo: this.route,
      queryParams: {
        mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal",
        from: this.callerApp,
      },
    });
    this.customContactService.manageEstemporaneoMode(false);
  }

  onShowEstemporaneoMode() {
    this.router.navigate(["./"], {
      relativeTo: this.route,
      queryParams: {
        mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal",
        from: this.callerApp,
      },
    });
    this.customContactService.manageEstemporaneoMode(true);

    if (
      this.callerApp == Apps.PICO &&
      (!!!this.contactListService.selectedContacts || this.contactListService.selectedContacts.length === 0) &&
      this.selectionModeActive === SelectionModes.MITTENTE &&
      !!this.customContactService._callerData.mail
    ) {
      if (this.customContactService._callerData.selectedContactsLists.MITTENTE.length === 0) {
        // this.customContactService.allSelectedContact = []
        this.customContactService._callerData.selectedContactsLists = {
          A: [],
          CC: [],
          MITTENTE: [],
        };
        const newEstemporaneoContact: SelectedContact = this.customContactService.createSelectedContactFromEmail(
          this.customContactService._callerData.mail
        );
        this.customContactService.manageSelectedContact(newEstemporaneoContact, SelectedContactType.MITTENTE, "SOSTITUISCE");
      }
    }
  }

  ngOnDestroy() {
    this.subscriptions.forEach((subscription) => {
      subscription.unsubscribe();
    });
  }

  public displayImportaCSVRecived(event: boolean) {
    this.displayImportaCSV = event;
    // console.log("aziendaSelezionataRecived", this.displayImportaCSV);
    // se non metto questo if mi dà l'errore ExpressionChangedAfterItHasBeenCheckedError
    // perchè _strutturaSelezionata è in un ngIf
    // if (this.displayImportaCSV) {
    //   this.displayImportaCSV = false;
    // }
  }
}
