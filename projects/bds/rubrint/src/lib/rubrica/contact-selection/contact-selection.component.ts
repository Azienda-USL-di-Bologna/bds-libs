import { Component, OnInit, OnDestroy, Input, ViewChild } from "@angular/core";
import { CustomContactService, SelectedContact, ProgressBarEvent } from "../services/custom-contact.service";
import { Subscription } from "rxjs";
import {
  Contatto,
  DettaglioContatto,
  ENTITIES_STRUCTURE,
  ContattoService,
  GroupContactsListTransient,
  GruppiContatti,
  ConfigurazioneService,
  Email,
  ParametroAziende,
  CategoriaContatto,
} from "@bds/internauta-model";
import { SelectedContactType, SelectionModes, Apps, VisualizationRequest } from "../utils/app-constants";
import { ConfirmationService, MenuItem, MessageService } from "primeng/api";
import { Menu } from "primeng/menu";
import { FiltersAndSorts, FilterDefinition, FILTER_TYPES } from "@bds/next-sdr";
import { DialogService } from "primeng/dynamicdialog";
import { ActivatedRoute, Router } from "@angular/router";

@Component({
  selector: "contact-selection",
  templateUrl: "./contact-selection.component.html",
  styleUrls: ["./contact-selection.component.scss"],
  standalone: false,
})
export class ContactSelectionComponent implements OnInit, OnDestroy {
  private subscriptions: Subscription[] = [];
  private _contatto: Contatto;
  private _caller: string;
  private _address: DettaglioContatto;
  private _actualAdress: DettaglioContatto;
  private _addressType: string;
  private group: Contatto;
  public displayProponiDomicilioDigitale: boolean = false;
  private idAziendeConRecuperaDomicilioDigitaleInadAttivo: number[] = [];

  /*
  devo usare un nome variabile come chiave per la confirmDialog, perché questo componente è presente varie volte nella pagina
  (una volta per ogni dettaglio contatto, più anche nella parte centrale). Se non mettessi un nome diverso per ogni component presente, il messaggio si attiverebbe
  N volte (una per ogni volta che il componente è presente in interfaccia)
  */
  public proponiDomicilioDigitaleOnContactSelectionKey: string = "proponiDomicilioDigitaleOnContactSelection_[caller]_[detailId]";
  // private areAllMail: boolean = true;

  @ViewChild("menu") private menu: Menu;
  public items: MenuItem[];
  public selectiondModes = SelectionModes;
  public selectionModeActive: SelectionModes = SelectionModes.OFF;
  public callerApp: Apps = Apps.NONE;
  public visualizationRequest: VisualizationRequest[] = [];
  public usingGruppiDestinatariInterni: boolean = false;

  @Input() set caller(caller: string) {
    this.proponiDomicilioDigitaleOnContactSelectionKey = this.proponiDomicilioDigitaleOnContactSelectionKey.replace(
      "[caller]",
      caller
    );
    this._caller = caller;
  }

  @Input() set contatto(contact: Contatto) {
    this._contatto = contact;
  }
  @Input() set address(address: any) {
    this._address = address;
    this._actualAdress = this._address;
    this.proponiDomicilioDigitaleOnContactSelectionKey = this.proponiDomicilioDigitaleOnContactSelectionKey.replace(
      "[detailId]",
      address.id
    );
  }
  @Input() set addressType(addressType: string) {
    this._addressType = addressType;
  }

  get Contatto(): Contatto {
    return this._contatto;
  }

  constructor(
    public customContactService: CustomContactService,
    private messageService: MessageService,
    private contactService: ContattoService,
    public dialogService: DialogService,
    private confirmationService: ConfirmationService,
    private configurazioneService: ConfigurazioneService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    // vincolo la funzione che customizza l'azione della dialog del domicilio digitale a questa istanza del componente, così quando viene usata 'this' non è undefined
    this.responseDialogPresenteDomicilioDigitaleCustom = this.responseDialogPresenteDomicilioDigitaleCustom.bind(this);

    this.subscriptions.push(
      this.customContactService.selectionModeActive.subscribe((selectionModeActive: SelectionModes) => {
        this.selectionModeActive = selectionModeActive;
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
          this.usingGruppiDestinatariInterni =
            this.visualizationRequest.includes(VisualizationRequest.FILTER_GROUPS) &&
            this.visualizationRequest.includes(VisualizationRequest.DESTINATARI_INTERNI);
        }
      })
    );

    // Mi salvo l'elenco di aziende che vogliono la funzionalità "recuperaDomicilioDigitaleInad"
    this.idAziendeConRecuperaDomicilioDigitaleInadAttivo =
      customContactService.getIdAziendeConRecuperaDomicilioDigitaleInadAttivo();
  }

  ngOnInit() {
    //sessionStorage.setItem("dataForRubricaInternauta","eyJtb2RlIjoiREVTVElOQVRBUkkiLCJhcHAiOiJwcm9jdG9uIiwiY29kaWNlQXppZW5kYSI6IjEwNSIsImd1aWQiOiI2QzQyRjA3Qi1FNjNCLUI4N0YtMEMxMi03MjlCQjNBQUZENDYiLCJzZWxlY3RlZENvbnRhY3RzTGlzdHMiOnsiQ0MiOlt7ImFkZHJlc3MiOnsiZGVzY3JpemlvbmUiOiJWQVJJTyIsIm1lenpvIjoiVmFyaW8iLCJpZFV0ZW50ZUluc2VyZW50ZURlc3RpbmF0YXJpbyI6ImYuZ3VzZWxsYSIsImlkIjo3NDA1ODU1fSwiY29udGFjdCI6eyJkZXNjcml6aW9uZSI6IkFtYWxnYW1hIGRpIGFsZ2FtYXppYSIsImNvbnRhdHRpRGVsR3J1cHBvTGlzdFRyYW5zaWVudCI6W3siYWRkcmVzcyI6eyJkZXNjcml6aW9uZSI6ImNvbXVuZS5zYWxnYXJlZGEudHZAcGVjdmVuZXRvLml0IiwibWV6em8iOiJQZWMiLCJpZFV0ZW50ZUluc2VyZW50ZURlc3RpbmF0YXJpbyI6ImYuZ3VzZWxsYSIsImlkIjo2NjY5MjR9LCJjb250YWN0Ijp7ImRlc2NyaXppb25lIjoiQ29tdW5lIERpIFNhbGdhcmVkYSAtIENvbXVuZSBEaSBTYWxnYXJlZGEiLCJjYXRlZ29yaWEiOiJFU1RFUk5PIiwiaWQiOjY0OTg4NiwiaWRfdmVjY2hpbyI6IiJ9LCJlc3RlbXBvcmFuZW8iOmZhbHNlfSx7ImFkZHJlc3MiOnsiZGVzY3JpemlvbmUiOiJwYWVlMDMxMDBnQHBlYy5pc3RydXppb25lLml0IiwibWV6em8iOiJQZWMiLCJpZFV0ZW50ZUluc2VyZW50ZURlc3RpbmF0YXJpbyI6ImYuZ3VzZWxsYSIsImlkIjo4NjM4NzR9LCJjb250YWN0Ijp7ImRlc2NyaXppb25lIjoiU2N1b2xhIFByaW1hcmlhIC0gQ2QgRS5TYWxnYXJpIC0gVWZmX0VmYXR0dXJhcGEgKFBhbGVybW8pIiwiY2F0ZWdvcmlhIjoiRVNURVJOTyIsImlkIjo3MTI4NjQsImlkX3ZlY2NoaW8iOiIifSwiZXN0ZW1wb3JhbmVvIjpmYWxzZX0seyJhZGRyZXNzIjp7ImRlc2NyaXppb25lIjoiZW1haWwuYmVsbGlzc2ltbzFAYmRzX3Rvb2xzLmNvbW0iLCJtZXp6byI6IlBlYyIsImlkVXRlbnRlSW5zZXJlbnRlRGVzdGluYXRhcmlvIjoiZi5ndXNlbGxhIiwiaWQiOjEwMTQ5ODMyfSwiY29udGFjdCI6eyJkZXNjcml6aW9uZSI6Ik9yaWdpbmFsIENvbnRhdHRvIFNhbCIsImNhdGVnb3JpYSI6IkVTVEVSTk8iLCJpZCI6NzI5NjYzMywiaWRfdmVjY2hpbyI6IiJ9LCJlc3RlbXBvcmFuZW8iOmZhbHNlfSx7ImFkZHJlc3MiOnsiZGVzY3JpemlvbmUiOiJjb211bmUuc2FsZ2FyZWRhLnR2QHBlY3ZlbmV0by5pdCIsIm1lenpvIjoiUGVjIiwiaWRVdGVudGVJbnNlcmVudGVEZXN0aW5hdGFyaW8iOiJmLmd1c2VsbGEiLCJpZCI6NjY2OTI0fSwiY29udGFjdCI6eyJkZXNjcml6aW9uZSI6IkNvbXVuZSBEaSBTYWxnYXJlZGEgLSBDb211bmUgRGkgU2FsZ2FyZWRhIiwiY2F0ZWdvcmlhIjoiRVNURVJOTyIsImlkIjo2NDk4ODYsImlkX3ZlY2NoaW8iOiIifSwiZXN0ZW1wb3JhbmVvIjpmYWxzZX0seyJhZGRyZXNzIjp7ImRlc2NyaXppb25lIjoicGFlZTAzMTAwZ0BwZWMuaXN0cnV6aW9uZS5pdCIsIm1lenpvIjoiUGVjIiwiaWRVdGVudGVJbnNlcmVudGVEZXN0aW5hdGFyaW8iOiJmLmd1c2VsbGEiLCJpZCI6ODYzODc0fSwiY29udGFjdCI6eyJkZXNjcml6aW9uZSI6IlNjdW9sYSBQcmltYXJpYSAtIENkIEUuU2FsZ2FyaSAtIFVmZl9FZmF0dHVyYXBhIChQYWxlcm1vKSIsImNhdGVnb3JpYSI6IkVTVEVSTk8iLCJpZCI6NzEyODY0LCJpZF92ZWNjaGlvIjoiIn0sImVzdGVtcG9yYW5lbyI6ZmFsc2V9LHsiYWRkcmVzcyI6eyJkZXNjcml6aW9uZSI6ImVtYWlsLmJlbGxpc3NpbW8xQGJkc190b29scy5jb21tIiwibWV6em8iOiJQZWMiLCJpZFV0ZW50ZUluc2VyZW50ZURlc3RpbmF0YXJpbyI6ImYuZ3VzZWxsYSIsImlkIjoxMDE0OTgzMn0sImNvbnRhY3QiOnsiZGVzY3JpemlvbmUiOiJPcmlnaW5hbCBDb250YXR0byBTYWwiLCJjYXRlZ29yaWEiOiJFU1RFUk5PIiwiaWQiOjcyOTY2MzMsImlkX3ZlY2NoaW8iOiIifSwiZXN0ZW1wb3JhbmVvIjpmYWxzZX1dLCJjYXRlZ29yaWEiOiJHUlVQUE8iLCJpZCI6NzQwNTg1NSwiaWRfdmVjY2hpbyI6IiJ9LCJlc3RlbXBvcmFuZW8iOmZhbHNlfSx7ImFkZHJlc3MiOnsiZGVzY3JpemlvbmUiOiJWQVJJTyIsIm1lenpvIjoiVmFyaW8iLCJpZFV0ZW50ZUluc2VyZW50ZURlc3RpbmF0YXJpbyI6ImYuZ3VzZWxsYSIsImlkIjo3NDA1ODU1fSwiY29udGFjdCI6eyJkZXNjcml6aW9uZSI6IkFtYWxnYW1hIGRpIGFsZ2FtYXppYSIsImNvbnRhdHRpRGVsR3J1cHBvTGlzdFRyYW5zaWVudCI6W3siYWRkcmVzcyI6eyJkZXNjcml6aW9uZSI6ImNvbXVuZS5zYWxnYXJlZGEudHZAcGVjdmVuZXRvLml0IiwibWV6em8iOiJQZWMiLCJpZFV0ZW50ZUluc2VyZW50ZURlc3RpbmF0YXJpbyI6ImYuZ3VzZWxsYSIsImlkIjo2NjY5MjR9LCJjb250YWN0Ijp7ImRlc2NyaXppb25lIjoiQ29tdW5lIERpIFNhbGdhcmVkYSAtIENvbXVuZSBEaSBTYWxnYXJlZGEiLCJjYXRlZ29yaWEiOiJFU1RFUk5PIiwiaWQiOjY0OTg4NiwiaWRfdmVjY2hpbyI6IiJ9LCJlc3RlbXBvcmFuZW8iOmZhbHNlfSx7ImFkZHJlc3MiOnsiZGVzY3JpemlvbmUiOiJwYWVlMDMxMDBnQHBlYy5pc3RydXppb25lLml0IiwibWV6em8iOiJQZWMiLCJpZFV0ZW50ZUluc2VyZW50ZURlc3RpbmF0YXJpbyI6ImYuZ3VzZWxsYSIsImlkIjo4NjM4NzR9LCJjb250YWN0Ijp7ImRlc2NyaXppb25lIjoiU2N1b2xhIFByaW1hcmlhIC0gQ2QgRS5TYWxnYXJpIC0gVWZmX0VmYXR0dXJhcGEgKFBhbGVybW8pIiwiY2F0ZWdvcmlhIjoiRVNURVJOTyIsImlkIjo3MTI4NjQsImlkX3ZlY2NoaW8iOiIifSwiZXN0ZW1wb3JhbmVvIjpmYWxzZX0seyJhZGRyZXNzIjp7ImRlc2NyaXppb25lIjoiZW1haWwuYmVsbGlzc2ltbzFAYmRzX3Rvb2xzLmNvbW0iLCJtZXp6byI6IlBlYyIsImlkVXRlbnRlSW5zZXJlbnRlRGVzdGluYXRhcmlvIjoiZi5ndXNlbGxhIiwiaWQiOjEwMTQ5ODMyfSwiY29udGFjdCI6eyJkZXNjcml6aW9uZSI6Ik9yaWdpbmFsIENvbnRhdHRvIFNhbCIsImNhdGVnb3JpYSI6IkVTVEVSTk8iLCJpZCI6NzI5NjYzMywiaWRfdmVjY2hpbyI6IiJ9LCJlc3RlbXBvcmFuZW8iOmZhbHNlfSx7ImFkZHJlc3MiOnsiZGVzY3JpemlvbmUiOiJjb211bmUuc2FsZ2FyZWRhLnR2QHBlY3ZlbmV0by5pdCIsIm1lenpvIjoiUGVjIiwiaWRVdGVudGVJbnNlcmVudGVEZXN0aW5hdGFyaW8iOiJmLmd1c2VsbGEiLCJpZCI6NjY2OTI0fSwiY29udGFjdCI6eyJkZXNjcml6aW9uZSI6IkNvbXVuZSBEaSBTYWxnYXJlZGEgLSBDb211bmUgRGkgU2FsZ2FyZWRhIiwiY2F0ZWdvcmlhIjoiRVNURVJOTyIsImlkIjo2NDk4ODYsImlkX3ZlY2NoaW8iOiIifSwiZXN0ZW1wb3JhbmVvIjpmYWxzZX0seyJhZGRyZXNzIjp7ImRlc2NyaXppb25lIjoicGFlZTAzMTAwZ0BwZWMuaXN0cnV6aW9uZS5pdCIsIm1lenpvIjoiUGVjIiwiaWRVdGVudGVJbnNlcmVudGVEZXN0aW5hdGFyaW8iOiJmLmd1c2VsbGEiLCJpZCI6ODYzODc0fSwiY29udGFjdCI6eyJkZXNjcml6aW9uZSI6IlNjdW9sYSBQcmltYXJpYSAtIENkIEUuU2FsZ2FyaSAtIFVmZl9FZmF0dHVyYXBhIChQYWxlcm1vKSIsImNhdGVnb3JpYSI6IkVTVEVSTk8iLCJpZCI6NzEyODY0LCJpZF92ZWNjaGlvIjoiIn0sImVzdGVtcG9yYW5lbyI6ZmFsc2V9LHsiYWRkcmVzcyI6eyJkZXNjcml6aW9uZSI6ImVtYWlsLmJlbGxpc3NpbW8xQGJkc190b29scy5jb21tIiwibWV6em8iOiJQZWMiLCJpZFV0ZW50ZUluc2VyZW50ZURlc3RpbmF0YXJpbyI6ImYuZ3VzZWxsYSIsImlkIjoxMDE0OTgzMn0sImNvbnRhY3QiOnsiZGVzY3JpemlvbmUiOiJPcmlnaW5hbCBDb250YXR0byBTYWwiLCJjYXRlZ29yaWEiOiJFU1RFUk5PIiwiaWQiOjcyOTY2MzMsImlkX3ZlY2NoaW8iOiIifSwiZXN0ZW1wb3JhbmVvIjpmYWxzZX1dLCJjYXRlZ29yaWEiOiJHUlVQUE8iLCJpZCI6NzQwNTg1NSwiaWRfdmVjY2hpbyI6IiJ9LCJlc3RlbXBvcmFuZW8iOmZhbHNlfV0sIkEiOlt7ImFkZHJlc3MiOnsiZGVzY3JpemlvbmUiOiJwLm9saXZpZXJpQHlhaG9vLml0IiwibWV6em8iOiJQZWMiLCJpZFV0ZW50ZUluc2VyZW50ZURlc3RpbmF0YXJpbyI6ImYuZ3VzZWxsYSIsImlkIjoxMTYxNjIyOH0sImNvbnRhY3QiOnsiZGVzY3JpemlvbmUiOiIiLCJjYXRlZ29yaWEiOiJFU1RFUk5PIiwiaWQiOjg5MjMxMjEsImlkX3ZlY2NoaW8iOiIifSwiZXN0ZW1wb3JhbmVvIjpmYWxzZX0seyJhZGRyZXNzIjp7ImRlc2NyaXppb25lIjoicC5vbGl2aWVyaUB5YWhvby5pdCIsIm1lenpvIjoiUGVjIiwiaWRVdGVudGVJbnNlcmVudGVEZXN0aW5hdGFyaW8iOiJmLmd1c2VsbGEiLCJpZCI6MTE2MTYyMjh9LCJjb250YWN0Ijp7ImRlc2NyaXppb25lIjoiIiwiY2F0ZWdvcmlhIjoiRVNURVJOTyIsImlkIjo4OTIzMTIxLCJpZF92ZWNjaGlvIjoiIn0sImVzdGVtcG9yYW5lbyI6ZmFsc2V9XX19");
  }

  public isButtonDisabled(): boolean {
    let isDisabled = false;

    if (this.customContactService._callerData && this.customContactService._callerData.selectedContactsLists) {
      if (this._addressType === "principale") {
        isDisabled = this.contactIsAlreadySelected();
      } else {
        isDisabled = this.addressIsAlreadySelected();
      }
    }
    return isDisabled;
  }

  /**
   * Gestisco la scelta di un indirizzo da parte dell'utente
   * @param type
   */
  public onSelection(event: any, type: string): void {
    if (this.callerApp === "procton" && this._contatto.categoria === "GRUPPO") {
      this.messageService.add({
        severity: "warn",
        summary: "Attenzione",
        detail: `I contatti interni di aziende diverse da quella in cui si
          sta protocollando non saranno inseriti come destinatari`,
        sticky: true,
      });
    }
    if (this.contactIsAlreadySelected()) {
      if (this._contatto.categoria === "GRUPPO") {
        this.messageService.add({
          key: "selectionInfo",
          severity: "info",
          summary: "Contatto selezionato",
          detail: "Il gruppo è già selezionato",
        }); // Avviso l'utente che è già inserito
      } else {
        if (this.addressIsAlreadySelected()) {
          this.showInfo(); // Avviso l'utente che è già inserito (TODO: ed eventualmente sposto da A a CC e viceversa)
        } else {
          if (this.selectionModeActive === SelectionModes.MITTENTE) {
            this.manageSelection(type, "SOSTITUISCE");
          } else {
            this.buildMenuItem(type); // Chiedo all'utente se vuole aggiungere o sostituire
            this.menu.toggle(event);
          }
        }
      }
    } else {
      if (this._address.domicilioDigitale || this._contatto.categoria === "GRUPPO") {
        this.manageSelection(type, this.selectionModeActive === SelectionModes.MITTENTE ? "SOSTITUISCE" : "INSERT");
      } else {
        this.customContactService.manageProgressBar({
          enable: true,
          caller: "LOADING_DOMICILIO_DIGITALE",
        } as ProgressBarEvent);
        if (
          this._contatto.idAziende &&
          this._contatto.idAziende.some((r) => this.idAziendeConRecuperaDomicilioDigitaleInadAttivo.includes(r))
        ) {
          const contattoAttuale = this._contatto;
          const dettaglioContattoAttuale = this._actualAdress;
          const obj = { type: type };
          //passo dalla funzione che controlla se esiste un domicilio digitale aggiornato. La risposta sarà gestita nella funzione responseDialogPresenteDomicilioDigitaleCustom
          this.customContactService.checkAndAskSostituzioneConDomicilioDigitale(
            contattoAttuale.id,
            dettaglioContattoAttuale.descrizione, // l'indirizzo email
            this.confirmationService, // per poter aprire poi il popuppino
            this.proponiDomicilioDigitaleOnContactSelectionKey, // la chiave che permetterà al popup di essere univoco
            this.responseDialogPresenteDomicilioDigitaleCustom, // passo come parametro la funzione customizzata che gestisce la risposta utente al popup
            obj // nell'obj metto i parametri che mi serviranno dopo la risposta dell'utente
          );
        } else {
          this.manageSelection(type, this.selectionModeActive === SelectionModes.MITTENTE ? "SOSTITUISCE" : "INSERT");
          this.customContactService.manageProgressBar({
            enable: false,
            caller: "LOADING_DOMICILIO_DIGITALE",
          } as ProgressBarEvent);
        }
      }
    }
  }

  /**
   * Chiama il manageSelectedContact sul service, il quale si occuperà di aggiornare i contatti selezionati
   * @param type
   * @param mode INSERT se sto inserendo un nuovo contatto-indirizzo, SOSTITUISCE se sto sostiuendo su indirizzo su un contatto già inserito
   * @param addressDaSostituire
   */
  private changeWithContattoDomicilioDigitale(emailDomicilioDigitale?: Email) {
    // const emailDomicilioDigitale = this._contatto.emailList.find(c => c.idDettaglioContatto.domicilioDigitale === true );
    this._actualAdress = emailDomicilioDigitale.idDettaglioContatto;
  }

  /**
   * Customizzo l'azione del popup che avvisa della presenza di un domicilio digitale. N.B. per fare questo ho aggiunto nel costruttore: this.responseCustom = this.responseCustom.bind(this);
   * In base alla risposta dell'utente alla dialog message del domcilio digitale, stabilisce se sostituire l'indirizzo. Se riceve un indirizzo nullo, vuol dire che non è stato trovato il domicilio digitale oppure che l'utente ha rifiutato
   * @param obj oggetto generico che in questo caso contiene il type 'cc' o 'to'
   * @param emailDomicilioDigitale
   */
  public responseDialogPresenteDomicilioDigitaleCustom(emailDomicilioDigitale: Email, obj: any) {
    if (emailDomicilioDigitale) {
      this.changeWithContattoDomicilioDigitale(emailDomicilioDigitale);
    }

    this.manageSelection(obj.type, this.selectionModeActive === SelectionModes.MITTENTE ? "SOSTITUISCE" : "INSERT");
  }

  /**
   * Chiama il manageSelectedContact sul service, il quale si occuperà di aggiornare i contatti selezionati
   * @param type
   * @param mode INSERT se sto inserendo un nuovo contatto-indirizzo, SOSTITUISCE se sto sostiuendo su indirizzo su un contatto già inserito
   * @param addressDaSostituire
   */
  private manageSelection(type: string, mode: string, addressDaSostituire?: DettaglioContatto) {
    if (this._contatto.categoria === "GRUPPO") {
      // console.log("gruppo selezionato : ", this._contatto);
      // load contatti da gruppo
      // create gruppo object
      this.loadGroupAndCallManageSelectedContact(this._contatto.id, type, mode);
    } else {
      this.customContactService.manageSelectedContact(
        {
          contact: this._contatto,
          address: this._actualAdress,
          estemporaneo: false,
        } as SelectedContact,
        type as SelectedContactType,
        mode,
        addressDaSostituire
      );
      this._actualAdress = this._address;
    }
  }

  private loadGroupAndCallManageSelectedContact(id: number, type: string, mode: string): void {
    const projection = ENTITIES_STRUCTURE.rubrica.contatto.customProjections.CustomContattoGruppoDetail;
    const filtersAndSorts: FiltersAndSorts = new FiltersAndSorts();
    filtersAndSorts.addFilter(new FilterDefinition("id", FILTER_TYPES.not_string.equals, id));
    this.customContactService.manageProgressBar({
      enable: true,
      caller: "LOADING_GROUP_EDITING",
    } as ProgressBarEvent);
    this.subscriptions.push(
      this.contactService.getData(projection, filtersAndSorts, null, null).subscribe(
        (res) => {
          this.customContactService.manageProgressBar({
            enable: false,
            caller: "LOADING_GROUP_EDITING",
          } as ProgressBarEvent);
          if (res) {
            this.group = <Contatto>res.results[0];
            const groupContactsListTransient: GroupContactsListTransient[] = [];
            // create address per il gruppo:
            const dettaglioGruppo = new DettaglioContatto();
            dettaglioGruppo.descrizione = this.group.tipo;
            dettaglioGruppo.id = this.group.id;
            dettaglioGruppo.tipo = this.group.tipo;
            // console.log("%c selected group is: ", 'background-color: yellow; color: black;', this.group);
            // console.log("%c selected group, address is: ", 'background-color: red; color: black;', dettaglioGruppo);

            this.group.contattiDelGruppoList.forEach((elem: GruppiContatti) => {
              if (elem.idContatto && elem.idDettaglioContatto) {
                let gruppo: GroupContactsListTransient = {
                  idGroup: this.group.id,
                  contact: elem.idContatto,
                  address: elem.idDettaglioContatto,
                };
                groupContactsListTransient.push(gruppo);
                //se voglio inviare solo le stutture inserite nel gruppo le prendo dal gruppo padre e le gestisco
                if (
                  this.customContactService._callerData.visualizationRequests?.includes(
                    VisualizationRequest.DESTINATARI_INTERNI
                  ) &&
                  this.customContactService._callerData.visualizationRequests?.includes(VisualizationRequest.FILTER_GROUPS) &&
                  elem.idContatto.categoria == CategoriaContatto.STRUTTURA
                ) {
                  this.customContactService.manageSelectedContact(
                    {
                      contact: elem.idContatto,
                      address: elem.idDettaglioContatto,
                      estemporaneo: false,
                    } as SelectedContact,
                    type as SelectedContactType,
                    mode
                  );
                }
              }
            });

            this.group.contattiDelGruppoListTransient = groupContactsListTransient;
            // console.log("%c selected group TRANSIENT is: ", 'background-color: yellow; color: black;', this.group);
            this.customContactService.manageSelectedContact(
              {
                contact: this.group,
                address: dettaglioGruppo,
                estemporaneo: false,
              } as SelectedContact,
              type as SelectedContactType,
              mode
            );
          }
        },
        (err) => {
          this.customContactService.manageProgressBar({
            enable: true,
            caller: "LOADING_GROUP_EDITING",
          } as ProgressBarEvent);
          this.messageService.add({
            severity: "error",
            summary: "Errore nel backend",
            detail: "Errore durante il caricamento del gruppo. Contattare Babelcare.",
          });
        }
      )
    );
  }

  private buildMenuItem(type: string) {
    this.items = [
      {
        label: "Aggiungi",
        items: [
          {
            label: `${this._address.descrizione.substring(0, 45)}`,
            command: (event) => this.manageSelection(type, "INSERT"),
          },
        ],
      },
      {
        label: "Sostituisci",
        items: this.customContactService.allSelectedContact
          .filter((c) => c.contact.id === this._contatto.id)
          .map((c) => {
            return {
              label: c.address.descrizione.substring(0, 45),
              command: (event) => this.manageSelection(type, "SOSTITUISCE", c.address),
            };
          }),
      },
    ];
  }

  /**
   * Se il dettaglioContatto è già selezionato torno true altrimenti false.
   */
  private addressIsAlreadySelected(): boolean {
    return this.customContactService.allSelectedContact.some((c) => {
      return c.contact.id === this._contatto.id && c.address.descrizione === this._address.descrizione;
    });
  }

  /**
   * Se il contatto è già selezionato torno true altrimenti false.
   */
  private contactIsAlreadySelected(): boolean {
    return this.customContactService.allSelectedContact.some((c) => {
      return c.contact.id === this._contatto.id;
    });
  }

  /**
   * Se il contatto è già selezionato torno true altrimenti false.
   */
  private hasContactDomicilioDigitale(): boolean {
    return this._contatto.emailList?.some((c) => c.idDettaglioContatto.domicilioDigitale);
  }

  /**
   * Se il gruppo contiene solo contatti mail ritorna true
   */
  //  private groupContactsAreAllMail(id: number) {
  //   const projection = ENTITIES_STRUCTURE.rubrica.contatto.customProjections.CustomContattoGruppoDetail;
  // 	const filtersAndSorts: FiltersAndSorts = new FiltersAndSorts();
  // 	filtersAndSorts.addFilter(new FilterDefinition("id", FILTER_TYPES.not_string.equals, id));
  //   this.contactService.getData(projection, filtersAndSorts, null, null).subscribe(res => {
  //     if(res){
  //       this.group = <Contatto>res.results[0];
  //       this.areAllMail = !(this.group.contattiDelGruppoList.some((elem: GruppiContatti) => elem.idDettaglioContatto.tipo !== 'EMAIL')) ;
  //       if(this.areAllMail === false) {
  //         this.displayeErrorGroup = true;
  //       };
  //     }
  //   });
  // }

  // modifyGroup() {

  //   const header: string = "Modifica sul documento i contatti del gruppo"

  //   const ref = this.dialogService.open(GroupModifyContactsComponent, {
  // 		data: {
  //       contact: {
  //         contact : this._contatto
  //       } as SelectedContact,
  //     },
  // 		header: header,
  // 		width: '70%',
  // 		dismissableMask: true
  // 	});

  //   ref.onClose.subscribe((res: Contatto) => {
  // 		// console.log("%c Inside ContactsSelectedTableComponent onEditGroupContacts", "background-color:blue; color: white", res);
  // 		if (res) {
  // 			console.log("%c Contatto ricevuto e modificato e: ", "background-color:blue; color: white", res);
  // 		}
  //   });
  // }

  private showInfo() {
    this.messageService.add({
      key: "selectionInfo",
      severity: "info",
      summary: "Contatto selezionato",
      detail: "L'indirizzo è già selezionato",
    });
  }

  /**
   * Metodo che si occupa di disiscriversi da tutte le subscription alla dismissione del componente
   */
  ngOnDestroy() {
    for (const s of this.subscriptions) {
      s.unsubscribe();
    }
    this.subscriptions = [];
  }
}
