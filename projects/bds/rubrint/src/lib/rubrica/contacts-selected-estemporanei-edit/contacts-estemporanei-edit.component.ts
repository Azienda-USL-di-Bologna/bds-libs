import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from "@angular/core";
import {
  CustomContactService,
  SelectedContact,
  DestinatarioEstemporaneo,
  FormDestEstemporaneoValue,
  TypeMezzo,
} from "../services/custom-contact.service";
import { Subscription } from "rxjs";
import { MessageService, SelectItem } from "primeng/api";
import { Apps, SelectedContactType, SelectionModes, SelectedContactStatus } from "../utils/app-constants";
import { NgForm } from "@angular/forms";
import { Contatto, DettaglioContatto, CategoriaContatto, TipoContatto, TipoDettaglio } from "@bds/internauta-model";

@Component({
    selector: "contacts-estemporanei-edit",
    templateUrl: "./contacts-estemporanei-edit.component.html",
    styleUrls: ["./contacts-estemporanei-edit.component.scss"],
    standalone: false
})
export class ContactsEstemporaneiEditComponent implements OnInit, OnDestroy {
  private subscriptions: Subscription[] = [];
  public callerApp: Apps = Apps.NONE;
  public callerAppEnum = Apps;
  public indirizzo;
  public selectionModeActive: SelectionModes = SelectionModes.OFF;
  public selectionModesEnum = SelectionModes;
  public selectedContactStatus: SelectedContactStatus;
  public reEmail =
    /^(([^'àèìòùÀÈÌÒÙáéíóúýÁÉÍÓÚÝâêîôûÂÊÎÔÛãñõÃÑÕäëïöüÿÄËÏÖÜŸçÇßØøÅåÆæœ<>()\[\]\\.,;:'\s@"]+(\.[^'àèìòùÀÈÌÒÙáéíóúýÁÉÍÓÚÝâêîôûÂÊÎÔÛãñõÃÑÕäëïöüÿÄËÏÖÜŸçÇßØøÅåÆæœ<>()\[\]\\.,;:'\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  public reTelefono = /^(\+?\d{1,}(\s?|\-?)\d*(\s?|\-?)\(?\d{2,}\)?(\s?|\-?)\d{3,}\s?\d{3,})$/;

  //
  // public allSelectedContacts: SelectedContact[];
  public mezzo: SelectItem[] = [];
  @ViewChild("sectionEstemporanei", { static: false }) sectionEstemporanei: ElementRef;
  @ViewChild("formDestEstemporaneo", { static: true }) formDestEstemporaneo: NgForm;

  //emailRegex = new RegExp(/^(([^<>()\[\]\.,;:\s@\"]+(\.[^<>()\[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\.,;:\s@\"]+\.)+[^<>()[\]\.,;:\s@\"]{2,})$/);
  //telRegex = new RegExp(/^[0-9]+[0-9]*$/);

  constructor(public customContactService: CustomContactService, private messageService: MessageService) {}

  ngOnInit() {
    //this.allSelectedContacts = this.customContactService.allSelectedContact;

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
    if (this.selectionModeActive === this.selectionModesEnum.DESTINATARI && this.callerApp === Apps.PICO) {
      // Mezzi di PICO PU
      this.mezzo = [
        { label: "Email", value: TypeMezzo.Email },
        { label: "Pec", value: TypeMezzo.Pec },
        { label: "P. Ordin", value: TypeMezzo.POrdin },
        { label: "Racc. A/R", value: TypeMezzo.RaccAR },
        { label: "Fax", value: TypeMezzo.Fax },
      ];
    } else if (this.selectionModeActive === this.selectionModesEnum.MITTENTE && this.callerApp === Apps.PICO) {
      // Mezzi di PICO PE
      // "A mano", "Babel", "Corriere", "Email", "Fax", "Pec", "Portale Web", "Posta ordinaria", "Postel", "Raccomandata", "Spedizione Annullata", "Tel", "Vario"
      this.mezzo = [
        { label: "A mano", value: TypeMezzo.Amano },
        { label: "Babel", value: TypeMezzo.Babel },
        { label: "Corriere", value: TypeMezzo.Corriere },
        { label: "Email", value: TypeMezzo.Email },
        { label: "Fax", value: TypeMezzo.Fax },
        { label: "Pec", value: TypeMezzo.Pec },
        { label: "Portale Web", value: TypeMezzo.PortaleWeb },
        { label: "Posta ordinaria", value: TypeMezzo.Postaordinaria },
        { label: "Pec", value: TypeMezzo.Pec },
        { label: "Raccomandata", value: TypeMezzo.Racc },
        //{ label: "Spedizione Annullata", value: TypeMezzo.SpedizioneAnnullata },
        { label: "Tel", value: TypeMezzo.Tel },
        { label: "Vario", value: TypeMezzo.Vario },
      ];
    } else {
      this.mezzo = [
        { label: "Email", value: TypeMezzo.Email },
        { label: "Pec", value: TypeMezzo.Pec },
        { label: "P. Ordin", value: TypeMezzo.PostaOrdinaria },
        { label: "Racc. A/R", value: TypeMezzo.Racc },
        { label: "Fax", value: TypeMezzo.Fax },
      ];
    }
  }

  ngAfterViewInit() {
    Promise.resolve().then(() => {
      this.formDestEstemporaneo.form.patchValue({
        type: "Email",
        insert: false,
      });
    });
  }

  // onRowEditInit(rowData) {
  //   console.log("onRowEditInit", rowData);
  // }

  // onRowEditCancel(rowData, ri) {
  //   console.log("onRowEditCancel", ri);
  // }

  /**
   * Vediamo se serve davvero sto metodo. se passi di qui diciamo dopo maggio 2021 lo puoi cancellare
   * @param formValue
   */
  private setMezzoCorrettoPerExternalApp(formValue): void {
    if (this.selectionModeActive === this.selectionModesEnum.DESTINATARI && this.callerApp === Apps.PICO) {
      // Ad oggi solo per pico PU è necessario modificare i mezzi.
      if (formValue.type === TypeMezzo.Racc) {
        formValue.type = TypeMezzo.RaccAR;
      } else if (formValue.type === TypeMezzo.PostaOrdinaria) {
        formValue.type = TypeMezzo.POrdin;
      }
    }
  }

  public onSubmit(buttonType, form: NgForm): void {
    const formValue = this.checkAndFillContactEstemporaneoDescription(form.value);
    // this.setMezzoCorrettoPerExternalApp(formValue);

    let tipoDettaglio: TipoDettaglio = null;
    if (
      formValue.type === TypeMezzo.Racc ||
      formValue.type === TypeMezzo.PostaOrdinaria ||
      formValue.type === TypeMezzo.RaccAR ||
      formValue.type === TypeMezzo.POrdin ||
      formValue.type === TypeMezzo.Amano ||
      formValue.type === TypeMezzo.Babel ||
      formValue.type === TypeMezzo.Corriere ||
      formValue.type === TypeMezzo.Postaordinaria ||
      formValue.type === TypeMezzo.Vario ||
      formValue.type === TypeMezzo.PortaleWeb
    ) {
      tipoDettaglio = TipoDettaglio.INDIRIZZO_FISICO;
    } else if (formValue.type === TypeMezzo.Fax || formValue.type === TypeMezzo.Tel) {
      tipoDettaglio = TipoDettaglio.TELEFONO;
    } else if (formValue.type === TypeMezzo.Email || formValue.type === TypeMezzo.Pec) {
      tipoDettaglio = TipoDettaglio.EMAIL;
    }

    if (this.selectionModeActive === this.selectionModesEnum.MITTENTE) {
      if (buttonType === SelectedContactType.MITTENTE) {
        // console.log({ buttonType, 'form': form.value })
        const newMittenteEstemporaneo = this.customContactService.createSelectedContactEstemporaneo(formValue, tipoDettaglio);
        this.customContactService.allSelectedContact = [];
        this.manageSelection(SelectedContactType.MITTENTE, "SOSTITUISCE", newMittenteEstemporaneo);
        // this.customContactService.allSelectedContact.push(newMittenteEstemporaneo)
      }
    } else {
      if (!this.checkIfcontactIsAlreadySelected(formValue)) {
        if (this.selectionModeActive === this.selectionModesEnum.DESTINATARI) {
          const newDestEstemporaneo = this.customContactService.createSelectedContactEstemporaneo(formValue, tipoDettaglio);
          if (buttonType === SelectedContactType.A) {
            // console.log({ buttonType, 'form': form.value })
            this.manageSelection(SelectedContactType.A, "INSERT", newDestEstemporaneo);
          }

          if (buttonType === SelectedContactType.CC) {
            // console.log({ buttonType, 'form': form.value })
            this.manageSelection(SelectedContactType.CC, "INSERT", newDestEstemporaneo);
          }
        }
      } else {
        this.showInfoAddressAlreadyInList();
      }
    }

    this.formDestEstemporaneo.reset();

    this.formDestEstemporaneo.form.patchValue({
      type: "Email",
      insert: false,
    });
  }

  /**
   * Chiama il manageSelectedContact sul service, il quale si occuperà di aggiornare i contatti selezionati
   * @param type
   * @param mode INSERT se sto inserendo un nuovo contatto-indirizzo // SOSTITUISCE se sto sostiuendo su indirizzo su un contatto già inserito
   * @param newEsse
   * @param addressDaSostituire
   */
  private manageSelection(type: string, mode: string, newEsse) {
    this.customContactService.manageSelectedContact(newEsse, type as SelectedContactType, mode);
  }

  // addDestinatarioEstemporaneoToSelectedContactsList(contactType: SelectedContactType, destEstemporaneo: SelectedContact) {
  //   this.allSelectedContacts.push(destEstemporaneo);
  //   this.customContactService._callerData[contactType].push(destEstemporaneo);
  // }

  /**
   *
   * @param formValue
   */
  checkAndFillContactEstemporaneoDescription(formValue: FormDestEstemporaneoValue): FormDestEstemporaneoValue {
    if (!!!formValue.description) {
      formValue.description = formValue.address as string;
    }
    return formValue;
  }

  // createSelectedContactEstemporaneo(formValue: FormDestEstemporaneoValue): SelectedContact {
  //   const newContact = new Contatto();
  //   newContact.descrizione = formValue.description;
  //   newContact.categoria = CategoriaContatto.ESTERNO;
  //   newContact.tipo = TipoContatto.PERSONA_FISICA;
  //   const newAddress = new DettaglioContatto();
  //   newAddress.descrizione = formValue.address as string;
  //   newAddress.mezzo = formValue.type;
  //   newAddress.tipo = formValue.type.toUpperCase();
  //   newAddress.principale = true;
  //   newAddress.eliminato = false;
  //   const newDestEstemp: SelectedContact = {
  //     contact: newContact,
  //     address: newAddress,
  //     estemporaneo: true,
  //     addToRubrica: formValue.insert,
  //     status: SelectedContactStatus.INITIAL
  //   }

  //   return newDestEstemp;
  // }

  // createDestinatarioEstemporaneo(formValue: FormDestEstemporaneoValue): DestinatarioEstemporaneo {

  //   const newDestEstemp: DestinatarioEstemporaneo = {
  //     address: {
  //       descrizione: formValue.address,
  //       mezzo: formValue.type,
  //       id: null
  //     },
  //     contact: {
  //       descrizione: formValue.description,
  //       categoria: "ESTERNO",
  //       id: null
  //     },
  //     addToRubrica: formValue.insert,
  //     estemporaneo: true,
  //     status: SelectedContactStatus.INITIAL
  //   }

  //   return newDestEstemp;
  // }

  /**
   * check if address is already selected
   * @param formValue
   */
  private checkIfcontactIsAlreadySelected(formValue: FormDestEstemporaneoValue): boolean {
    return this.customContactService.allSelectedContact.some((c) => {
      return !!!c.contact.id && c.address.descrizione === formValue.address;
    });
  }

  private showInfoAddressAlreadyInList() {
    this.messageService.add({ severity: "info", summary: "Contatto selezionato", detail: "L'indirizzo è già inserito" });
  }

  /**
   * La funzione torna false se il valore della cella indicata non è valido
   * @param rowData
   * @param nomeCella
   */
  public validaCella(rowData: any, nomeCella: string): boolean {
    let cellaValida = true;
    switch (nomeCella) {
      case "recapito":
        if (rowData.address.descrizione == null || rowData.address.descrizione == "") {
          cellaValida = false;
        } else if (rowData.address.mezzo === TypeMezzo.Email || rowData.address.mezzo === TypeMezzo.Pec) {
          if (!this.reEmail.test(String(rowData.address.descrizione).toLowerCase())) {
            cellaValida = false;
          }
        } else if (rowData.address.mezzo === TypeMezzo.Fax || rowData.address.mezzo === TypeMezzo.Tel) {
          if (!this.reTelefono.test(String(rowData.address.descrizione).toLowerCase())) {
            cellaValida = false;
          }
        }
        // Se non è ne fax ne mail ne pec allora non deve fare match con la regex di telefono e mail
        else if (
          (rowData.address.mezzo !== TypeMezzo.PortaleWeb &&
            this.reTelefono.test(String(rowData.address.descrizione).toLowerCase())) ||
          this.reEmail.test(String(rowData.address.descrizione).toLowerCase())
        ) {
          cellaValida = false;
        }
        break;
    }
    /**
     * Attenzione questo if elese funziona solo fintanto he la cella validata è solo una. Nel caso attuale è "recapito".
     * Questio contiene errori viene controllato al click su conferma destinatari/ conferma mittente.
     */
    if (cellaValida === false) {
      rowData.contieneErrori = true;
    } else {
      rowData.contieneErrori = false;
    }
    return cellaValida;
  }

  public svuotaRecapito() {
    this.indirizzo = "";
  }

  /**
   * Chiama il manageSelectedContact sul service, il quale si occuperà di aggiornare i contatti selezionati
   * @param type
   * @param mode INSERT se sto inserendo un nuovo contatto-indirizzo, SOSTITUISCE se sto sostiuendo su indirizzo su un contatto già inserito
   * @param addressDaSostituire
   */
  // private manageSelection(type: string, mode: string, addressDaSostituire?: DettaglioContatto, formValue: formDestEstemporaneoValue) {
  //     this.customContactService.manageSelectedContact(
  //       {
  //         contact: this._contatto,
  //         address: this._address
  //       } as SelectedContact,
  //       type as SelectedContactType,
  //       mode,
  //       addressDaSostituire
  //     );
  // }

  ngOnDestroy() {
    this.subscriptions.forEach((subscription) => {
      subscription.unsubscribe();
    });
  }
}
