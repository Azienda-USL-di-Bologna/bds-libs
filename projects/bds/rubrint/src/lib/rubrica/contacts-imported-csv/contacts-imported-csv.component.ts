import { HttpClient } from "@angular/common/http";
import { Component, EventEmitter, OnInit, Output, ViewChild } from "@angular/core";
import { BackendUtilityService, OggettonePermessiEntitaGenerator, UtilityFunctions } from "@bds/common-tools";
import {
  Applicazioni,
  BaseUrls,
  BaseUrlType,
  CategoriaContatto,
  Contatto,
  CUSTOM_SERVER_METHODS,
  DettaglioContatto,
  Email,
  ENTITIES_STRUCTURE,
  getInternautaUrl,
  GruppoCSV,
  Indirizzo,
  PermessoEntitaStoredProcedure,
  Telefono,
  TipoContatto,
  TipoDettaglio,
} from "@bds/internauta-model";
import { BatchOperation, BatchOperationTypes, NextSdrEntity } from "@bds/next-sdr";
import { ConfirmationService, MessageService, SelectItem } from "primeng/api";
import { FileUpload } from "primeng/fileupload";
import { Table } from "primeng/table";
import { BehaviorSubject, Subscription } from "rxjs";
import { CustomContactService, ExternalAppData, SelectedContact } from "../services/custom-contact.service";
import { PermessiContattoService } from "../services/permessi-contatto.service";
import { Apps } from "../utils/app-constants";

@Component({
    selector: "contact-imported-csv",
    templateUrl: "./contacts-imported-csv.component.html",
    styleUrls: ["./contacts-imported-csv.component.scss"],
    standalone: false
})
export class ContactImportedCsv implements OnInit {
  @ViewChild("importaCSV") fileUploadInput: FileUpload;
  @ViewChild("dtCSV") dt: Table;

  @Output() displayImportaCSVEmit = new EventEmitter<boolean>();
  subscriptions: Subscription[] = [];
  uploadedFiles: any[] = [];
  allToImportContacts: CSVRow[] = [];
  uploadedFile: File;
  displayProgressBar: boolean = false;
  public app: string;
  public salvaProtocontatti: boolean = false;
  public gruppoDisplay: boolean = false;
  public gruppoSave: boolean = false;
  public gruppoName: string = "";
  public tipoDestinatari = "";
  private headerIsCorrect: boolean = false;
  public showSpinner: boolean = false;
  public callerApp: Apps = Apps.NONE;
  /**
   * campo per capire quali elementi sono sbagliati
   * ogni stringa contiene: numeroRigha + "." + nomeCella
   * esempio ["1.titolo", "3.personaAzienda"]
   */
  public cellaByRowInErrore: string[] = new Array();

  public pa: SelectItem[] = [
    { label: "Seleziona", value: null },
    { label: "Privato", value: "Privato" },
    { label: "Azienda", value: "Azienda" },
    { label: "Errore", value: "Errore" },
  ];

  public tipiRecapiti: SelectItem[] = [
    { label: "Seleziona", value: null },
    { label: "Email", value: "Email", title: "Email" },
    { label: "Pec", value: "Pec", title: "Pec" },
    { label: "Telefono", value: "Telefono", title: "Telefono" },
    { label: "Fax", value: "Fax", title: "Fax" },
    { label: "Indirizzo", value: "Indirizzo", title: "Indirizzo" },
    { label: "Codifica sconosciuta", value: "Errore" },
  ];

  public tipiRecapitiTAB: SelectItem[] = [
    { label: "Seleziona", value: null },
    { label: "Email", value: "Email", title: "Email" },
    { label: "Pec", value: "Pec", title: "Pec" },
    { label: "Telefono", value: "Telefono", title: "Telefono" },
    { label: "Fax", value: "Fax", title: "Fax" },
    { label: "Indirizzo", value: "Indirizzo", title: "Indirizzo" },
  ];

  public cols: any[] = [
    { field: "titolo", header: "Titolo", tooltip: "", styleClass: "table-column-titolo" },
    { field: "cognome", header: "Cognome/Rag.Soc. azienda", tooltip: "Campo obbligatorio", styleClass: "table-column-cognome" },
    { field: "nome", header: "Nome", tooltip: "", styleClass: "table-column-nome" },
    { field: "pa", header: "Privato/Azienda (P/A)", tooltip: "Campo obbligatorio", styleClass: "table-column-pa" },
    { field: "cf", header: "Codice Fiscale", tooltip: "", styleClass: "table-column-cf" },
    { field: "piva", header: "Partita IVA", tooltip: "", styleClass: "table-column-piva" },
    {
      field: "tipiRecapiti",
      header: "Tipo Recapito",
      tooltip: "1 - Email, 2 - Pec, 3  - Telefono, 4 - Fax, 5 - Indirizzo, campo obbligatorio",
      styleClass: "table-column-tipiRecapiti",
    },
    { field: "recapito", header: "Recapito", tooltip: "Campo obbligatorio", styleClass: "table-column-recapito" },
  ];

  private externalData: ExternalAppData;
  private allSelectedContact: SelectedContact[] = [];
  private _estemporaneoMode = new BehaviorSubject<boolean>(false);
  private namefile: string;
  public boolAllToImportContacts: boolean = false;
  public entitiesPermettenda: any[] = [];
  private reEmail =
    /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  private reTelefono = /^(\+?\d{1,}(\s?|\-?)\d*(\s?|\-?)\(?\d{2,}\)?(\s?|\-?)\d{3,}\s?\d{3,})$/;
  blob: Blob;

  constructor(
    protected _http: HttpClient,
    private messageService: MessageService,
    public confirmationService: ConfirmationService,
    private customContactService: CustomContactService,
    private permissionManagerService: PermessiContattoService,
    private backendUtilityService: BackendUtilityService
  ) {
    this.subscriptions.push(
      this.customContactService.callerApp.subscribe((app: Apps) => {
        this.callerApp = app;
      })
    );
  }
  ngOnInit() {
    //da commentare prima di metterlo su gdml
    
    this.initializeDestinatariFromSessionStorage();
  }

  public displayImportaCSVEmiter(event: boolean) {
    console.log("displayImportaCSVEmiter", event);
    this.displayImportaCSVEmit.emit(event);
  }

  public handleChange(value1: any, value2: any) {
    console.log("value1", value1);
    console.log("value2", value2);
  }

  public onUpload(event) {
    console.log("sono in upload", event);
    this.messageService.add({ severity: "info", summary: "File Uploaded", detail: "" });
  }

  public onError(event) {
    console.log("errore sticazzi", event);
    this.messageService.add({
      severity: "error",
      summary: "Errore",
      detail: "C'è stato un errore nel caricamento del csv, contattare l'help desk",
    });
  }

  public beforeUploadCheck(event) {
    console.log("beforeUploadCheck", event);
  }

  public onFileReset(event) {
    console.log("onFileReset", event);
    this.allToImportContacts = [];
    this.boolAllToImportContacts = false;
    this.fileUploadInput.clear();
  }
  public onBeforeUpload(event) {
    console.log("onBeforeUpload", event);
  }

  private saveContacts(): void {
    const batchOperation: BatchOperation[] = [];
    let conuntRigheInErrore = 0;
    this.allToImportContacts.forEach((element) => {
      if (element.contieneErrori) {
        /* Questa riga è stata segnata come contenente errori almeno una volta. 
          Potrebbe essere però stata corretta, quindi controllo se non ha più errori-
          Se ne ha ancora skippo la riga. Essendo dentro un forEach per skippare si usa return e non continue.
        */
        if (
          this.validaCella(element, "titolo") === false ||
          this.validaCella(element, "cognome") === false ||
          this.validaCella(element, "nome") === false ||
          this.validaCella(element, "personaAzienda") === false ||
          this.validaCella(element, "codiceFiscale") === false ||
          this.validaCella(element, "partitaIva") === false ||
          this.validaCella(element, "tipoRecapito") === false ||
          this.validaCella(element, "recapito") === false
        ) {
          conuntRigheInErrore++;
          return;
        }
      }
      const newContact: Contatto = this.generaContattoInternauta(element);

      //aggiunro l'elemento alla batch operation
      batchOperation.push({
        operation: BatchOperationTypes.INSERT,
        entityPath: BaseUrls.get(BaseUrlType.Rubrica) + "/" + ENTITIES_STRUCTURE.rubrica.contatto.path,
        entityBody: newContact as NextSdrEntity,
      } as BatchOperation);
    });

    if (conuntRigheInErrore > 0) {
      // il confirmation dialog viene ereditato dal componente padre
      this.confirmationService.confirm({
        message: `Ci sono ${conuntRigheInErrore} righe in errore. Queste non verranno salvate. Vuoi Continuare ?`,
        header: "Conferma",
        icon: "pi pi-exclamation-triangle",
        key: "confirmation",
        accept: () => {
          this.displayProgressBar = true;
          this.subscriptions.push(
            this.customContactService.batchHttpCall(batchOperation).subscribe((res: BatchOperation[]) => {
              this.messageService.add({ severity: "success", summary: "Successo", detail: `Salvataggio avvenuto con successo.` });
              this.closeAll();
              this.showSpinner = false;
              this.gruppoDisplay = false;
              this.allToImportContacts = [];
              this.displayImportaCSVEmiter(false);
              this.displayProgressBar = false;
              this.customContactService.manageShowPopupMergeContatti(false);
            })
          );
        },
        reject: () => {},
      });
      //this.messageService.add({ key: "contactImportCsvToast", life: 5000, severity: "warn", summary: "Attenzione", detail: `Ci sono ${conuntRigheInErrore} righe in errore. Queste non verranno salvate.` });
    } else {
      //this.displayProgressBar = true;
      this.subscriptions.push(
        this.customContactService.batchHttpCall(batchOperation).subscribe((res: BatchOperation[]) => {
          console.log("Ok", res);
          this.gruppoDisplay = false;
          this.messageService.add({
            key: "ImportCsvToast",
            severity: "success",
            life: 5000,
            summary: "Successo",
            detail: `Salvataggio avvenuto con successo.`,
          });
          this.closeAll();
          this.showSpinner = false;
          this.allToImportContacts = [];
          this.boolAllToImportContacts = false;
          this.fileUploadInput.clear();
          this.displayImportaCSVEmiter(false);
          this.displayProgressBar = false;
          this.customContactService.manageShowPopupMergeContatti(false);
        })
      );
    }

    // this.subscriptions.push(this.customContactService.batchHttpCall(batchOperation).subscribe((res: BatchOperation[]) => {
    //   this.messageService.add({ severity: "success", summary: "Successo", detail: `Salvataggio avvenuto con successo.` });
    //   this.displayImportaCSVEmiter(false);
    //   this.displayProgressBar = false;
    //   // for(let executedBatchOperation of res){
    //   //   if(executedBatchOperation['operation'] === BatchOperationTypes.INSERT){
    //   //     let contact = executedBatchOperation['entityBody'] as Contatto;
    //   //     console.log("salvo i permessi su questo contatto", contact);
    //   //     this.managePermessiAndSave(contact);
    //   //   }
    //   // }
    //   this.customContactService.manageShowPopupMergeContatti(false);
    // }));
  }

  private managePermessiAndSave(contact: Contatto) {
    const permessiDaAggiungere = this.permissionManagerService.parseAddedContactsPermessionsToEntitaStoreProcedure(
      this.entitiesPermettenda,
      contact
    );
    this.managePermessiDiUnContatto(permessiDaAggiungere);
  }

  private managePermessiDiUnContatto(permessiDaSalvare: PermessoEntitaStoredProcedure[]) {
    // const permessiDaSalvare = this.permissionManagerService.eliminaPermessi(permessiContatto);
    const permessiAggiunti: OggettonePermessiEntitaGenerator = new OggettonePermessiEntitaGenerator(null);
    console.log("%c managePermessiDiUnContatto ", "background:green;");

    this.permissionManagerService
      .managePermissionsAdvanced(permessiDaSalvare, permessiAggiunti.getPermessiEntita(), null, ["RUBRICA"], ["CONTATTO"])
      .subscribe(
        (res) => {
          // console.log("%c eliminati ", 'background-color: red; color: black;',res);
        },
        (err) => {
          this.messageService.add({
            severity: "error",
            summary: "Errore",
            detail: "Errore durante la modifica dei permessi.",
          });
          console.log("%c ERROR ", "background-color: red; color: black;", err);
        }
      );
  }

  private sistemaMezzoAndDescrizionePerProcton(gruppoJson: any): void {
    gruppoJson.contact.contattiDelGruppoListTransient.forEach((contatto) => {
      if (contatto.contact.titolo != null || contatto.contact.titolo != "") {
        contatto.contact.descrizione = contatto.contact.titolo + " " + contatto.contact.descrizione;
      }
      if (contatto.address.mezzo === tipoRecapito.Indirizzo) {
        contatto.address.mezzo = "P. Ordin.";
      } else if (contatto.address.mezzo === tipoRecapito.Telefono) {
        contatto.address.mezzo = "Fax";
      }
    });
  }

  public salvaGruppo(applicazione: string, tipoDesti: string): void {
    console.log("applicazione: ", applicazione);
    console.log("tipoDestinatari: ", tipoDesti);
    if (applicazione === "procton") {
      this.salvaDest(tipoDesti);
      this.gruppoDisplay = false;
    } else {
      //creo json gruppo e mando a mio custom controller
      console.log("e che cazzo");
      let gruppoInternauta = this.generaGruppoInternauta();
      const savingData: any = Object.assign({}, gruppoInternauta);
      const apiUrl = getInternautaUrl(BaseUrlType.Rubrica) + "/" + CUSTOM_SERVER_METHODS.salvaGruppo;
      this.sendPost(apiUrl, savingData);
    }
    this.gruppoDisplay = false;
  }

  public cancelDialog() {
    this.gruppoDisplay = false;
  }

  public salvaDest(tipoDestinatari: string) {
    console.log("salva", tipoDestinatari);
    let gruppoJson = this.generaGruppoJson("procton");
    //console.log(this.externalData);
    if (tipoDestinatari === "rubrica") {
      this.saveContacts();
    } else {
      this.sistemaMezzoAndDescrizionePerProcton(gruppoJson);

      // Solo se tutte le righe sono ok faccio procedere l'utente. Altrimenti gliele faccio mettere bene.
      for (let element of this.allToImportContacts) {
        if (element.contieneErrori) {
          if (
            this.validaCella(element, "titolo") === false ||
            this.validaCella(element, "cognome") === false ||
            this.validaCella(element, "nome") === false ||
            this.validaCella(element, "personaAzienda") === false ||
            this.validaCella(element, "codiceFiscale") === false ||
            this.validaCella(element, "partitaIva") === false ||
            this.validaCella(element, "tipoRecapito") === false ||
            this.validaCella(element, "recapito") === false
          ) {
            this.messageService.add({
              severity: "warn",
              summary: "Destinatari non inseriti",
              detail: "E' necessario correggere i dati segnati in rosso per proseguire.",
            });
            return;
          }
        }
      }

      if (tipoDestinatari === "principali") {
        this.externalData.selectedContactsLists.A.push(gruppoJson);
      } else if (tipoDestinatari === "coinvolti") {
        this.externalData.selectedContactsLists.CC.push(gruppoJson);
      }
      console.log(this.externalData);
      const savingData: any = Object.assign({}, this.externalData);
      const apiUrl = getInternautaUrl(BaseUrlType.Rubrica) + "/" + CUSTOM_SERVER_METHODS.sendSelectedContactsToExternalApp;
      savingData.selectedContactsLists = JSON.stringify(this.externalData.selectedContactsLists);
      this.sendPost(apiUrl, savingData);
    }
    this.showSpinner = false;
  }

  private closeAll() {
    if (this.app !== "procton") {
      this.displayImportaCSVEmiter(false);
    } else {
      window.close();
    }
  }

  public sendPost(apiUrl: string, savingData: any) {
    this._http.post(apiUrl, savingData).subscribe(
      (res) => {
        console.log("Ok", res);
        this.gruppoDisplay = false;
        this.messageService.add({
          key: "ImportCsvToast",
          severity: "success",
          life: 10000,
          summary: "Gruppo aggiunto con successo",
          detail: `Il gruppo con nome "${this.gruppoName.toString()}" è stato inserito correttamente`,
        });
        this.closeAll();
        console.log("grupponame", this.gruppoName);
        this.showSpinner = false;
        this.gruppoDisplay = false;
        this.allToImportContacts = [];
        this.boolAllToImportContacts = false;
        this.fileUploadInput.clear();
        this.displayImportaCSVEmiter(false);
      },
      (err) => {
        console.log("errore", err);
        this.showSpinner = false;
        this.messageService.add({
          key: "ImportCsvToast",
          severity: "error",
          life: 10000,
          summary: "Gruppo non inserito",
          detail: " Non è stato possibile inserire il gruppo correttamente",
        });
        console.log("grupponame", this.gruppoName);
        this.gruppoDisplay = false;
      }
    );
  }
  private generaContattoInternauta(element: CSVRow): Contatto {
    const newContact = new Contatto();
    newContact.descrizione = this.descrizioneContatto(element);
    newContact.eliminato = false;
    newContact.modificabile = true;
    if (element.pa == tipiPersone.A) {
      newContact.ragioneSociale = element.cognome;
      newContact.tipo = TipoContatto.AZIENDA;
    } else {
      newContact.nome = element.nome;
      newContact.cognome = element.cognome;
      newContact.tipo = TipoContatto.PERSONA_FISICA;
    }
    newContact.titolo = element.titolo;
    newContact.provenienza = Apps.RUBRICACSV;
    newContact.partitaIva = element.piva;
    newContact.codiceFiscale = element.cf;
    newContact.riservato = false;
    newContact.daVerificare = false;
    newContact.categoria = CategoriaContatto.ESTERNO;
    newContact.emailList = [];
    newContact.telefonoList = [];
    newContact.indirizziList = [];
    console.log("element", element);

    switch (element.tipoRecapito) {
      case tipoRecapito.Email: {
        const newEmail = new Email();
        newEmail.email = element.recapito;
        newEmail.pec = false;
        newEmail.principale = true;
        newEmail.provenienza = Apps.RUBRICACSV;
        newEmail.idDettaglioContatto = {
          tipo: TipoDettaglio.EMAIL,
          eliminato: false,
          principale: true,
          descrizione: element.recapito,
        } as DettaglioContatto;
        newContact.emailList.push(newEmail);
        break;
      }
      case tipoRecapito.Pec: {
        const newEmail = new Email();
        newEmail.email = element.recapito;
        newEmail.pec = true;
        newEmail.principale = true;
        newEmail.provenienza = Apps.RUBRICACSV;
        newEmail.idDettaglioContatto = {
          tipo: TipoDettaglio.EMAIL,
          eliminato: false,
          principale: true,
          descrizione: element.recapito,
        } as DettaglioContatto;
        newContact.emailList.push(newEmail);
        break;
      }
      case tipoRecapito.Telefono: {
        const newTelefono = new Telefono();
        newTelefono.numero = element.recapito;
        newTelefono.fax = false;
        newTelefono.descrizione = element.recapito;
        newTelefono.principale = true;
        newTelefono.provenienza = Apps.RUBRICACSV;
        newTelefono.idDettaglioContatto = {
          tipo: TipoDettaglio.TELEFONO,
          eliminato: false,
          principale: true,
          descrizione: element.recapito,
        } as DettaglioContatto;
        newContact.telefonoList.push(newTelefono);
        break;
      }
      case tipoRecapito.Fax: {
        const newTelefono = new Telefono();
        newTelefono.numero = element.recapito;
        newTelefono.fax = true;
        newTelefono.descrizione = element.recapito;
        newTelefono.principale = true;
        newTelefono.provenienza = Apps.RUBRICACSV;
        newTelefono.idDettaglioContatto = {
          tipo: TipoDettaglio.TELEFONO,
          eliminato: false,
          principale: true,
          descrizione: element.recapito,
        } as DettaglioContatto;
        newContact.telefonoList.push(newTelefono);
        break;
      }
      case tipoRecapito.Indirizzo: {
        const newIndirizzo = new Indirizzo();
        newIndirizzo.via = element.recapito;
        newIndirizzo.principale = true;
        newIndirizzo.provenienza = Apps.RUBRICACSV;
        newIndirizzo.idDettaglioContatto = {
          tipo: TipoDettaglio.INDIRIZZO_FISICO,
          eliminato: false,
          principale: true,
          descrizione: element.recapito,
        } as DettaglioContatto;
        newContact.indirizziList.push(newIndirizzo);
        break;
      }
      default: {
        console.log(element);
        break;
      }
    }
    console.log("newContact", newContact);
    return newContact;
  }

  private generaGruppoInternauta(): GruppoCSV {
    let gruppo = new GruppoCSV();
    gruppo.descrizione = this.gruppoName;
    gruppo.categoria = CategoriaContatto.GRUPPO;
    gruppo.tipo = TipoContatto.VARIO;
    gruppo.eliminato = false;
    gruppo.daVerificare = false;
    gruppo.modificabile = true;
    gruppo.protocontatto = false;
    gruppo.riservato = false;
    gruppo.provenienza = Apps.RUBRICACSV;
    let contattiDelGruppoList: Contatto[] = [];
    let conuntRigheInErrore = 0;
    this.allToImportContacts.forEach((element) => {
      if (element.contieneErrori) {
        /* Questa riga è stata segnata come contenente errori almeno una volta. 
          Potrebbe essere però stata corretta, quindi controllo se non ha più errori-
          Se ne ha ancora skippo la riga. Essendo dentro un forEach per skippare si usa return e non continue.
        */
        if (
          this.validaCella(element, "titolo") === false ||
          this.validaCella(element, "cognome") === false ||
          this.validaCella(element, "nome") === false ||
          this.validaCella(element, "personaAzienda") === false ||
          this.validaCella(element, "codiceFiscale") === false ||
          this.validaCella(element, "partitaIva") === false ||
          this.validaCella(element, "tipoRecapito") === false ||
          this.validaCella(element, "recapito") === false
        ) {
          conuntRigheInErrore++;
          return;
        }
      }
      contattiDelGruppoList.push(this.generaContattoInternauta(element));
    });
    gruppo.contattiContenuti = contattiDelGruppoList;
    return gruppo;
  }

  private generaGruppoJson(appli: string) {
    let gruppoJson: any = {};
    let gruppoContact: any = {};
    let gruppoAddress: any = {};
    let contattiDelGruppoListTransient: any[] = [];
    this.allToImportContacts.forEach((element) => {
      let contact = this.generateJsonContactContatto(element);
      let address = this.generateJsonAddressContatto(element);

      let contattoGruppo: any = {
        estemporaneo: true,
        contact: contact,
        id: null,
        address: address,
      };
      contattiDelGruppoListTransient.push(contattoGruppo);
    });
    gruppoContact = {
      descrizione: this.gruppoName,
      contattiDelGruppoListTransient: contattiDelGruppoListTransient,
      categoria: "GRUPPO",
      id: null,
    };
    gruppoAddress = {
      descrizione: "VARIO",
      mezzo: "Vario",
      tipo: "VARIO",
      eliminato: false,
      idUtenteInserenteDestinatario: sessionStorage.getItem("loggedUser")["username"],
      id: null,
    };
    gruppoJson = {
      address: gruppoAddress,
      contact: gruppoContact,
      estemporaneo: true,
      dacsv: true,
    };
    //console.log(gruppoJson);
    return gruppoJson;
  }

  private generateJsonContactContatto(element: CSVRow): JSON {
    let contact: any = {
      titolo: this.titoloContatto(element),
      descrizione: this.descrizioneContatto(element),
      categoria: "ESTERNO",
      tipo: element.tipoRecapito.toUpperCase,
      id: null,
    };
    return contact;
  }

  private generateJsonAddressContatto(element: CSVRow): JSON {
    let address: any = {
      descrizione: element.recapito,
      mezzo: element.tipoRecapito,
      tipo: element.tipoRecapito.toUpperCase,
      idUtenteInserenteDestinatario: sessionStorage.getItem("loggedUser")["username"],
      id: null,
    };
    return address;
  }

  private descrizioneContatto(element: CSVRow): string {
    let res = "";
    if (element.pa == tipiPersone.P) {
      res = element.cognome + " " + element.nome;
    } else {
      res = element.cognome;
    }

    if (res == "") {
      res = element.pa == tipiPersone.P ? element.cf : element.piva;
    }
    if (res == "") {
      res = element.recapito;
    }
    return res;
  }

  private titoloContatto(element: CSVRow): string {
    let res = "";
    if (element.pa == tipiPersone.P) {
      if (element.titolo != null || element.titolo) {
        res = element.titolo;
      }
    }
    return res;
  }

  public initializeDestinatariFromSessionStorage(): void {
    // la funzione atob server per decodificare la stringa base64 con cui viene passato dataForRubricaInternauta per evitare problemi coi caratteri strambi
    if (!!sessionStorage.getItem("dataForRubricaInternauta")) {
      console.log("ATOB()", UtilityFunctions.b64DecodeUnicode(sessionStorage.getItem("dataForRubricaInternauta")));
      this.externalData = JSON.parse(UtilityFunctions.b64DecodeUnicode(sessionStorage.getItem("dataForRubricaInternauta")));

      console.log("%c destinatari is: ", "background-color:blue;", this.externalData);
      if (this.externalData != null && !this.externalData.selectedContactsLists) {
        this.externalData.selectedContactsLists = {
          A: [],
          CC: [],
          MITTENTE: [],
        };
      } else {
        // check for contacts estemporanei
        let estemporaneoMode = false;
        if (!!!this.externalData.selectedContactsLists["A"]) this.externalData.selectedContactsLists["A"] = [];
        if (!!!this.externalData.selectedContactsLists["CC"]) this.externalData.selectedContactsLists["CC"] = [];
        if (!!!this.externalData.selectedContactsLists["MITTENTE"]) this.externalData.selectedContactsLists["MITTENTE"] = [];
        this.externalData.selectedContactsLists["A"].forEach((c) => {
          if (c.contact.id === null || c.contact.id === undefined || !!!c.contact.id) {
            estemporaneoMode = true;
          }
          this.allSelectedContact.push(c);
        });
        this.externalData.selectedContactsLists["CC"].forEach((c) => {
          if (c.contact.id === null || c.contact.id === undefined || !!!c.contact.id) estemporaneoMode = true;
          this.allSelectedContact.push(c);
        });
        this.externalData.selectedContactsLists["MITTENTE"].forEach((c) => {
          if (c.contact.id === null || c.contact.id === undefined || !!!c.contact.id) estemporaneoMode = true;
          this.allSelectedContact.push(c);
        });
        if (estemporaneoMode) this.manageEstemporaneoMode(true);
      }
      console.log("%c destinatari READY is: ", "background-color:red;", this.externalData);
      this.app = this.externalData.app;
    }
  }

  public manageEstemporaneoMode(show: boolean) {
    this._estemporaneoMode.next(show);
  }

  private getHeaderArray(csvRecordsArray: any, delimiter?: string) {
    const csvDelimiter = delimiter || ";";
    const header = csvRecordsArray[0].split(csvDelimiter);
    const headerArray = [];
    for (let i = 0; i < header.length; i++) {
      headerArray.push(header[i].replace(/"/g, "").toLowerCase().trim());
    }
    return headerArray;
  }

  /*
    Added an if condition to check if header length.
    If it is 8 it means that the file uploaded has the tittle columns
    If if is not it means they are using a old CSV file that priviosly
    did not have Titolo column. So we just add an ampty titolo.
  */
  getDataRecordsArrayFromCSVFile(csvRecordsArray: any, headerLength: any) {
    let csvArr = [];
    for (let i = 1; i < csvRecordsArray.length; i++) {
      let j = 0;
      let curruntRecord = (<string>csvRecordsArray[i]).split(";");
      console.log(curruntRecord);
      if (curruntRecord.length == headerLength) {
        let csvRecord: CSVRow = new CSVRow();
        csvRecord.contieneErrori = false;
        if (headerLength === 8) {
          csvRecord.titolo = curruntRecord[j++].trim();
        } else {
          csvRecord.titolo = "";
        }
        csvRecord.cognome = curruntRecord[j++].trim();
        csvRecord.nome = curruntRecord[j++].trim();
        switch (curruntRecord[j++].trim().toUpperCase()) {
          case "P": {
            csvRecord.pa = tipiPersone.P;
            break;
          }
          case "A": {
            csvRecord.pa = tipiPersone.A;
            break;
          }
          default: {
            csvRecord.pa = "Errore";
          }
        }
        csvRecord.cf = curruntRecord[j++].trim();
        csvRecord.piva = curruntRecord[j++].trim();
        switch (curruntRecord[j++].trim()) {
          case "1": {
            csvRecord.tipoRecapito = tipoRecapito.Email;
            break;
          }
          case "2": {
            csvRecord.tipoRecapito = tipoRecapito.Pec;
            break;
          }
          case "3": {
            csvRecord.tipoRecapito = tipoRecapito.Telefono;
            break;
          }
          case "4": {
            csvRecord.tipoRecapito = tipoRecapito.Fax;
            break;
          }
          case "5": {
            csvRecord.tipoRecapito = tipoRecapito.Indirizzo;
            break;
          }
          default: {
            csvRecord.tipoRecapito = "Codifica sconosciuta";
            break;
          }
        }
        csvRecord.recapito = curruntRecord[j++].trim();
        csvArr.push(csvRecord);
      } else if (i != csvRecordsArray.length - 1) {
        let numero_riga: number = i + 1;
        this.messageService.add({
          severity: "warn",
          summary: "Attenzione",
          life: 10000,
          detail:
            "La riga " +
            numero_riga +
            " contiene un numero errato di colonne e non verrà aggiunta. Si prega di controllare che i campi non contengano punti e virgola ' ; '",
        });
      }
    }
    return csvArr;
  }

  public uploadHandler(event) {
    if (this.fileUploadInput) {
      this.onFileReset(event);
    }
    console.log("uploadHandler da fizzare", event);
    this.uploadedFile = event.files[0];
    this.namefile = this.uploadedFile.name;
    this.gruppoName = this.uploadedFile.name;
    const reader = new FileReader();
    reader.readAsText(this.uploadedFile);
    reader.onload = () => {
      const csvData = reader.result;
      const csvRecordsArray = (<string>csvData).split(/\r\n|\n/);
      console.log(csvRecordsArray);
      const csvHeaderRow = this.getHeaderArray(csvRecordsArray);
      this.headerIsCorrect = false;
      /**A questo punto dobbiamo controllare che stia usando il separatore giusto */
      this.checkHeaderLength(csvHeaderRow);
      if (this.headerIsCorrect) {
        this.allToImportContacts = this.getDataRecordsArrayFromCSVFile(csvRecordsArray, csvHeaderRow.length);
        this.boolAllToImportContacts = true;
        for (let i = 0; i < this.allToImportContacts.length; i++) {
          this.validaCella(this.allToImportContacts[i], "titolo", i);
          this.validaCella(this.allToImportContacts[i], "cognome", i);
          this.validaCella(this.allToImportContacts[i], "nome", i);
          this.validaCella(this.allToImportContacts[i], "personaAzienda", i);
          this.validaCella(this.allToImportContacts[i], "codiceFiscale", i);
          this.validaCella(this.allToImportContacts[i], "partitaIva", i);
          this.validaCella(this.allToImportContacts[i], "tipoRecapito", i);
          this.validaCella(this.allToImportContacts[i], "recapito", i);
        }
        console.log(this.allToImportContacts, this.allToImportContacts.length);
      } else {
        this.messageService.add({
          key: "contactImportCsvToast",
          severity: "error",
          summary: "Errore",
          life: 10000,
          detail:
            "Il numero di colonne non corrisponde a quello atteso. Si ricorda di usare il punto e virgola ' ; ' come separatore nel file csv.",
        });
      }
      // this.allToImportContacts = this.getDataRecordsArrayFromCSVFile(csvRecordsArray, csvHeaderRow.length);
      // this.boolAllToImportContacts=true;
      // console.log(this.allToImportContacts, this.allToImportContacts.length);
    };
  }
  /**
   * La funzione serve a controllare
   * It is ajusted to accept also the previous CSV files without TITOLO
   */
  private checkHeaderLength(csvHeaderRow) {
    if (csvHeaderRow.length === this.cols.length || csvHeaderRow.length === this.cols.length - 1) {
      this.headerIsCorrect = true;
      console.log(csvHeaderRow.lenght);
    }
  }

  /**
   * La funzione torna false se il valore della cella indicata non è valido
   * @param rowData
   * @param nomeCella
   */
  public validaCella(rowData: CSVRow, nomeCella: string, index?: number): boolean {
    let cellaValida = true;
    switch (nomeCella) {
      case "titolo":
        if (rowData.pa === tipiPersone.A && rowData.titolo != null && rowData.titolo != "") cellaValida = false;
        break;
      case "cognome":
        if (rowData.cognome == null || rowData.cognome == "") cellaValida = false;
        break;
      case "nome":
        if (rowData.pa === tipiPersone.P && (rowData.nome == null || rowData.nome == "")) cellaValida = false;
        if (rowData.pa === tipiPersone.A && rowData.nome != null && rowData.nome != "") cellaValida = false;
        break;
      case "personaAzienda":
        if (rowData.pa !== tipiPersone.P && rowData.pa !== tipiPersone.A) cellaValida = false;
        break;
      case "codiceFiscale":
        // Nessun controllo è presvisto per il codice fiscale
        break;
      case "partitaIva":
        // Nessun controllo è presvisto per la partita iva
        break;
      case "tipoRecapito":
        if (!this.tipiRecapitiTAB.some((e) => e.value === rowData.tipoRecapito && e.value !== null)) cellaValida = false;
        break;
      case "recapito":
        if (rowData.recapito == null || rowData.recapito == "") cellaValida = false;
        if (
          (rowData.tipoRecapito === tipoRecapito.Email || rowData.tipoRecapito === tipoRecapito.Pec) &&
          !this.reEmail.test(String(rowData.recapito).toLowerCase())
        )
          cellaValida = false;
        if (
          (rowData.tipoRecapito === tipoRecapito.Telefono || rowData.tipoRecapito === tipoRecapito.Fax) &&
          !this.reTelefono.test(String(rowData.recapito).toLowerCase())
        )
          cellaValida = false;
        break;
    }
    if (index !== undefined) {
      let cella = index + "." + nomeCella;
      let present: number;
      for (let i = 0; i < this.cellaByRowInErrore.length; i++) {
        if (this.cellaByRowInErrore[i] === cella) {
          present = i;
          break;
        }
      }
      if (cellaValida === false) {
        if (present == undefined) {
          this.cellaByRowInErrore.push(cella);
        }
      } else {
        if (present != undefined) {
          this.cellaByRowInErrore.splice(present, 1);
        }
      }
    }
    if (cellaValida === false) {
      rowData.contieneErrori = true;
    }
    return cellaValida;
  }

  /*
  funzione per scaricare il modello CSV per importare i contatti in rubrica
  */
  public downloadCsvModel() {
    //per ora il modello è uno unico
    const idAzienda: number = 2;

    this.backendUtilityService.getCsvFileFromRemote(idAzienda, Applicazioni.rubrica, "modelloCSV").subscribe((data: any) => {
      UtilityFunctions.downLoadFile(data, "text/csv", "modelloContatti.csv");
    });
  }
}

export class CSVRow {
  public titolo: string;
  public cognome: string;
  public nome: string;
  public pa: string;
  public cf: string;
  public piva: string;
  public tipoRecapito: string;
  public recapito: string;
  public contieneErrori: boolean;
}
enum tipoRecapito {
  Email = "Email",
  Pec = "Pec",
  Telefono = "Telefono",
  Fax = "Fax",
  Indirizzo = "Indirizzo",
}
enum tipiPersone {
  P = "Privato",
  A = "Azienda",
}
