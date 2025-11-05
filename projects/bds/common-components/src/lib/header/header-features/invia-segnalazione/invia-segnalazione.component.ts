import { Component, OnInit, OnDestroy, Output, EventEmitter, ViewChild } from "@angular/core";
import { UntypedFormBuilder, Validators, UntypedFormGroup } from "@angular/forms";
import { JwtLoginService, UtenteUtilities } from "@bds/jwt-login";
import { Subscription } from "rxjs";
import { MessageService, ConfirmationService, SelectItem } from "primeng/api";
import {
  ToolsService,
  Azienda,
  UtenteService,
  Struttura,
  AutorizzatoreModificheDocumentaliService,
  ENTITIES_STRUCTURE,
  AutorizzatoreModificheDocumentali,
  ConfigurazioneService,
  ParametroAziende,
  BaseUrlType,
  CUSTOM_SERVER_METHODS,
  getInternautaUrl,
} from "@bds/internauta-model";
import { FilterDefinition, FiltersAndSorts, FILTER_TYPES } from "@bds/next-sdr";
import { Editor } from "primeng/editor";
import { HttpClient, HttpParams } from "@angular/common/http";
const MAX_FILE_SIZE_UPLOAD = 52428800;

@Component({
    selector: "prp-invia-segnalazione",
    templateUrl: "./invia-segnalazione.component.html",
    styleUrls: ["./invia-segnalazione.component.scss"],
    standalone: false
})
export class InviaSegnalazioneComponent implements OnInit, OnDestroy {
  @Output() dialogVisibile: EventEmitter<boolean> = new EventEmitter<boolean>();

  // @ViewChild("dropdown", null) private dropdownAziende: Dropdown;
  @ViewChild("editor", {}) editor: Editor;

  private utenteConnesso: UtenteUtilities;
  private utenteWithStruttureAndResponsabili: any[] = [];
  private utenteSub: Subscription;
  utenteEmails: SelectItem[] = [];
  public aziende: Azienda[];
  public strutture: Struttura[] = [];
  public isEmailCorrect: boolean = true;
  public disable: boolean = true;
  public isEmailDirtyAndTouched: boolean = false;
  public usaNuoveFunzioniBabelForm: boolean = false;
  private aziendeCheUsanoNuoveFunzionalitaBabelForm: number[] = [];
  private autorizzatori: AutorizzatoreModificheDocumentali[] = [];

  public tipiSegnalazione = [
    { value: "FORMAZIONE", label: "Formazione" },
    { value: "MALFUNZIONAMENTO", label: "Malfunzionamento" },
    { value: "CORREZIONE_DOCUMENTALE", label: "Correzione documentale" },
  ];

  emailRegex = new RegExp(
    /^(([^&#!?'òùàèéì%+*§$£<>()\[\]\.,;:\s@\"]+(\.[^<>&#!?'òùàèéì%+*§$£()\[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()&#!?'%òùàèéì+*§$£[\]\.,;:'\s@\"]+\.)+[^<>&#!?%'òùàèéì+*§$£()[\]\.,;:'\s@\"]{2,})$/
  );
  telefonoRegex = new RegExp(/^[0-9]{9,}$/);
  testoSenzaImmaginiRegex = new RegExp(/^((?!img.+src=).)*$/);

  public segnalazioneForm: UntypedFormGroup = this.formBuilder.group({
    azienda: [null, [Validators.required]],
    cognome: [{ value: "", disabled: true }, [Validators.required]],
    nome: [{ value: "", disabled: true }, [Validators.required]],
    username: ["", [Validators.required]],
    struttura: [{ value: "", disabled: true }],
    telefono: ["", [Validators.required, Validators.pattern(this.telefonoRegex)]],
    mail: ["", [Validators.required, Validators.pattern(this.emailRegex)]],
    oggetto: ["", [Validators.required]],
    descrizione: ["", [Validators.required, Validators.pattern(this.testoSenzaImmaginiRegex)]],
    allegati: [[]],
    tipologiaSegnalazione: ["", []],
    autorizzatore: [{ value: "", disabled: true }],
  });

  constructor(
    private loginService: JwtLoginService,
    private toolsService: ToolsService,
    private formBuilder: UntypedFormBuilder,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private utenteService: UtenteService,
    private autorizzatoreModificheDocumentaliService: AutorizzatoreModificheDocumentaliService,
    private configurazioneService: ConfigurazioneService,
    protected http: HttpClient
  ) {}

  ngOnInit() {
    this.utenteSub = this.loginService.loggedUser$.subscribe((utente: UtenteUtilities) => {
      if (utente) {
        this.utenteConnesso = utente;
        console.log("inside send ISSUE form , user is:", this.utenteConnesso);
        this.aziende = utente.getUtente().aziendeAttive;
        /* Precompilo la form con i dati dell'utente */
        this.azienda.setValue(this.aziende.find((a) => a.id === this.utenteConnesso.getUtente().aziendaLogin.id));
        this.cognome.setValue(this.utenteConnesso.getUtente().idPersona.cognome);
        this.nome.setValue(this.utenteConnesso.getUtente().idPersona.nome);
        this.username.setValue(this.utenteConnesso.getUtente().username);
        this.telefono.setValue(this.utenteConnesso.getUtente().telefono);

        const autorizzatoreFiltersAndSorts: FiltersAndSorts = new FiltersAndSorts();
        this.aziende.forEach((a) => {
          autorizzatoreFiltersAndSorts.addFilter(new FilterDefinition("idAzienda.id", FILTER_TYPES.not_string.equals, a.id));
        });
        this.autorizzatoreModificheDocumentaliService
          .getData(
            ENTITIES_STRUCTURE.scrivania.autorizzatoremodifichedocumentali.standardProjections
              .AutorizzatoreModificheDocumentaliWithIdPersona,
            autorizzatoreFiltersAndSorts
          )
          .subscribe((res) => {
            console.log(res);
            this.autorizzatori = res.results as AutorizzatoreModificheDocumentali[];
            this.autorizzatore.setValue(
              this.autorizzatori.find(
                (a) => a.fk_idAzienda.id === this.utenteConnesso.getUtente().aziendaLogin.id
              ) /* ?.idPersona.descrizione */
            );
          });

        this.configurazioneService
          .getParametriAziende("usaNuoveFunzioniBabelForm", null, null)
          .subscribe((parametriAziende: ParametroAziende[]) => {
            parametriAziende.forEach((pa) => {
              if (JSON.parse(pa.valore)) {
                this.aziendeCheUsanoNuoveFunzionalitaBabelForm = pa.idAziende;
              }
            });
            this.usaNuoveFunzioniBabelForm = this.aziendeCheUsanoNuoveFunzionalitaBabelForm.includes(
              this.utenteConnesso.getUtente().aziendaLogin.id
            );
            if (this.usaNuoveFunzioniBabelForm) {
              // this.tipologiaSegnalazione.setValidators([Validators.required]);
              this.segnalazioneForm.controls.tipologiaSegnalazione.setValidators([Validators.required]);
            }
          });

        /* Prendo tutte le mail di tutti gli utenti */
        const filtersAndSorts: FiltersAndSorts = new FiltersAndSorts();
        filtersAndSorts.addFilter(
          new FilterDefinition("idPersona", FILTER_TYPES.not_string.equals, this.utenteConnesso.getUtente().idPersona.id)
        );
        filtersAndSorts.addFilter(new FilterDefinition("attivo", FILTER_TYPES.not_string.equals, true));
        this.utenteService
          .getData("UtenteWithStruttureAndResponsabiliCustom", filtersAndSorts, null, null)
          .toPromise()
          .then((a) => {
            console.log("user active azziendas", a.results);
            this.utenteWithStruttureAndResponsabili = a.results;
            this.loadStruttura(this.azienda.value);
            // const apiUrl =
            //   getInternautaUrl(BaseUrlType.Baborg) +
            //   "/getAllEmailAddressByPerson";
            // const params: HttpParams = new HttpParams().set(
            //   "idPersona",
            //   this.utenteConnesso.getUtente().idPersona.id.toString()
            // );

            // this.http.get(apiUrl, { params: params }).subscribe((res) => {
            //   res.forEach((el) => {
            //     if (
            //       !this.utenteEmails.some((x) => {
            //         return x.value === el.value;
            //       })
            //     ) {
            //       //only adds email if value not in array
            //       this.utenteEmails.push(el);
            //     }
            //   });
            // });

            for (let i = 0; i < a.results.length; i++) {
              if (a.results[i].emails && a.results[i].emails.length > 0) {
                a.results[i].emails
                  .map((email) => {
                    return {
                      label: email,
                      value: email,
                      disabled: !this.emailRegex.test(email),
                      title: email,
                    } as SelectItem;
                  })
                  .forEach((el) => {
                    if (
                      !this.utenteEmails.some((x) => {
                        return x.value === el.value;
                      })
                    ) {
                      //only adds email if value not in array
                      this.utenteEmails.push(el);
                    }
                  });
              }
            }

            console.log("user has these valid emails: ", this.utenteEmails);
            if (this.utenteEmails.length > 0) {
              this.mail.setValue(this.utenteEmails[0].value);
            } else {
              this.mail.setValue(null);
            }
          })
          .catch((error) => {
            console.log("ERROR", error);
          });
      }
    });
  }

  editorInit(event) {
    console.log("inside Quill", event);

    const quill = event.editor;
    const toolbar = quill.getModule("toolbar");
    const tooltips = {
      bold: "Grassetto (CTRL+B)",
      italic: "Corsivo (CTRL+I)",
      underline: "Sottolineato (CTRL+U)",
      link: "Inserisci collegamento ipertestuale (CTRL+K)",
      image: "Inserisci immagini incorporate",
      "code-block": "Blocco di codice",
      clean: "Rimuovi formattazione",
    };

    const showTooltip = (el) => {
      const tool = el.className.replace("ql-", "");
      if (tooltips[tool]) {
        el.setAttribute("title", tooltips[tool]);
      } else if (el && el.value && el.value === "ordered") {
        el.setAttribute("title", "Elenco numerato");
      } else if (el && el.value && el.value === "bullet") {
        el.setAttribute("title", "Elenco puntato");
      }
    };

    const toolbarElement = document.querySelector(".ql-toolbar");
    if (toolbarElement) {
      const matches = toolbarElement.querySelectorAll("button");
      const arrays = Array.prototype.slice.call(matches); // Array.from(matches);
      for (let i = 0; i < matches.length; i++) {
        showTooltip(matches[i]);
      }
      const header = document.querySelector(".ql-header");
      if (header) {
        header.setAttribute("title", "Dimensione carattere");
      }
      const font = document.querySelector(".ql-font");
      if (font) {
        font.setAttribute("title", "Tipo di carattere");
      }
      const color = document.querySelector(".ql-color");
      if (color) {
        color.setAttribute("title", "Colore carattere");
      }
      const background = document.querySelector(".ql-background");
      if (background) {
        background.setAttribute("title", "Colore sfondo");
      }
      const align = document.querySelector(".ql-align");
      if (align) {
        align.setAttribute("title", "Allinea testo");
      }
    }
  }

  /**
   * Metodo chiamato quando vengono inseriti nuovi allegati. Viene fatto un controllo
   * sulla dimensione max consentita e vengono accodati alla variabile delle form
   * @param event L'evento dell'input field
   * @param fileinput Il reference del tag input html
   */
  onFileChange(event, fileinput) {
    const fileForm = this.allegati;
    for (const file of event.target.files) {
      if (!fileForm.value.find((element) => element.name === file.name)) {
        const maxFilesSize = fileForm.value.reduce(
          (tot, element) => (element.id ? tot + element.size * 0.71 : tot + element.size),
          0
        );
        if (file.size && maxFilesSize + file.size <= MAX_FILE_SIZE_UPLOAD) {
          fileForm.value.push(file);
          fileForm.setValue([...fileForm.value]);
        } else {
          this.messageService.add({
            key: "inviaSegnalazione",
            severity: "warn",
            summary: "Attenzione",
            detail:
              "Il file " +
              file.name +
              " non è stato caricato. La " +
              "dimensione massima degli allegati supera quella consentita (50 Mb).",
            life: 10000,
          });
        }
      }
    }
    fileinput.value = null; // Reset dell'input
  }

  /**
   * Svuota l'array che contiene gli allegati
   */
  clearAttachmentsField() {
    console.log(this.mail);

    const fileForm = this.allegati;
    if (fileForm.value && fileForm.value.length > 0) {
      this.confirmationService.confirm({
        key: "inviaSegnalazione",
        message: "Vuoi rimuovere tutti gli allegati?",
        header: "Conferma",
        icon: "pi pi-exclamation-triangle",
        accept: () => {
          this.allegati.setValue([]);
        },
        reject: () => {},
      });
    }
  }

  /**
   * Il metodo chiamato quando viene inviata la form
   * @param form La form da inviare
   */
  onSubmit() {
    const formData: FormData = this.buildFormToSend();
    this.toolsService.inviaSegnalazione(formData).subscribe(
      (res) => {
        this.messageService.add({
          key: "inviaSegnalazione",
          severity: "success",
          summary: "Segnalazione inviata!",
          detail: "La segnalazione è stata inviata con successo!",
          life: 4000,
        });
      },
      (err) => {
        this.messageService.add({
          key: "inviaSegnalazione",
          severity: "error",
          summary: "Errore durante l'invio",
          detail: "C'è stato un errore nell'invio della segnalazione.",
          life: 4000,
        });
      }
    );
    this.close();
  }

  /**
   * Costruisce la form da inviare al service
   */
  buildFormToSend(): FormData {
    const formToSend = new FormData();
    Object.keys(this.segnalazioneForm.controls).forEach((key) => {
      switch (key) {
        case "allegati":
          const files = this.allegati.value;
          files.forEach((file) => {
            formToSend.append(key, file);
          });
          break;
        case "azienda":
          formToSend.append(key.toString(), this.segnalazioneForm.get(key).value.descrizione);
          break;
        case "struttura":
          if (this.segnalazioneForm.get(key).value != "") {
            formToSend.append(key.toString(), this.segnalazioneForm.get(key).value.id);
          }
          break;
        case "autorizzatore":
          if (this.segnalazioneForm.get(key).value) {
            formToSend.append("descrizioneAutorizzatore", this.segnalazioneForm.get(key).value.idPersona.descrizione);
            formToSend.append("emailAutorizzatore", this.segnalazioneForm.get(key).value.email);
          }
          break;
        default:
          formToSend.append(key.toString(), this.segnalazioneForm.get(key).value);
          break;
      }

      /* if (key === "allegati") {  // Gli allegati vanno aggiunti singolarmente
        const files = this.allegati.value;
        files.forEach(file => {
          formToSend.append(key, file);
        });
      } else {
        formToSend.append(key.toString(), this.feedbackForm.get(key).value);
      } */
    });
    console.log(formToSend);
    return formToSend;
  }

  /**
   * Chiude il dialog lanciando un emit al componente che lo ha aperto
   */
  close() {
    this.dialogVisibile.emit(true);
  }

  ngOnDestroy() {
    this.utenteSub.unsubscribe();
  }

  onSelect(event: any) {
    for (let file of event.files) {
      this.allegati.value.push(file);
    }
    for (let file of this.allegati.value) {
      console.log("file: " + file.name);
    }
  }

  onRemove(event: any) {
    this.allegati.value.forEach((element, index) => {
      if (element.name == event.file.name) this.allegati.value.splice(index, 1);
    });
    for (let file of this.allegati.value) {
      console.log("file rimanenti: " + file.name);
    }
  }

  /**
   * Fa la conversione dei byte degli allegati in mb
   * @param bytes I bytes del file
   * @param originalBytes Booleano per fare la conversione oppure no tenendo il valore originale
   */
  formatSize(bytes, originalBytes?) {
    const originalTotalSize = bytes;
    if (!originalBytes) {
      bytes = bytes * 0.71;
    }
    const totalSizeKB = bytes / Math.pow(1000, 1);
    if (totalSizeKB < 1) {
      const byte = originalBytes ? originalTotalSize : (originalTotalSize * 0.72).toFixed(0);
      if (+byte < 1) {
        return "1B";
      } else {
        return (originalBytes ? originalTotalSize : (originalTotalSize * 0.72).toFixed(0)) + "B";
      }
    }
    const totalSizeMB = bytes / Math.pow(1000, 2);
    if (totalSizeMB < 1) {
      return totalSizeKB.toFixed(1) + "KB";
    }
    return totalSizeMB.toFixed(1) + "MB";
  }

  /**
   * Getters della form
   */
  get azienda() {
    return this.segnalazioneForm.get("azienda");
  }
  get cognome() {
    return this.segnalazioneForm.get("cognome");
  }
  get nome() {
    return this.segnalazioneForm.get("nome");
  }
  get struttura() {
    return this.segnalazioneForm.get("struttura");
  }
  get username() {
    return this.segnalazioneForm.get("username");
  }
  get telefono() {
    return this.segnalazioneForm.get("telefono");
  }
  get mail() {
    return this.segnalazioneForm.get("mail");
  }
  get oggetto() {
    return this.segnalazioneForm.get("oggetto");
  }
  get descrizione() {
    return this.segnalazioneForm.get("descrizione");
  }
  get allegati() {
    return this.segnalazioneForm.get("allegati");
  }
  get tipologiaSegnalazione() {
    return this.segnalazioneForm.get("tipologiaSegnalazione");
  }
  get autorizzatore() {
    return this.segnalazioneForm.get("autorizzatore");
  }

  /* 
  Per l'autocomplete
  */
  public filteredAziende: Azienda[];
  public filteredStruttura: Struttura[] = [];
  public filteredMails: any[];
  filterAziende(event) {
    let filtered: any[] = [];
    for (let i = 0; i < this.aziende.length; i++) {
      let resp = this.aziende[i];
      if (resp.descrizione.toLowerCase().indexOf(event.query.toLowerCase()) == 0) {
        filtered.push(resp);
      }
    }
    this.filteredAziende = filtered;
  }

  filterStruttura(event) {
    let filtered: any[] = [];
    for (let i = 0; i < this.strutture.length; i++) {
      let resp = this.strutture[i];
      if (resp.nome.toLowerCase().indexOf(event.query.toLowerCase()) == 0) {
        filtered.push(resp);
      }
    }
    this.filteredStruttura = filtered;
  }

  selectAzienda(item: Azienda) {
    this.azienda.setValue(item);
    this.autorizzatore.setValue(this.autorizzatori.find((a) => a.fk_idAzienda.id === item.id) /* ?.idPersona.descrizione */);
    this.usaNuoveFunzioniBabelForm = this.aziendeCheUsanoNuoveFunzionalitaBabelForm.includes(item.id);
    if (this.usaNuoveFunzioniBabelForm) {
      //this.tipologiaSegnalazione.setValidators([Validators.required]);
      this.segnalazioneForm.controls.tipologiaSegnalazione.setValidators([Validators.required]);
      this.segnalazioneForm.controls.tipologiaSegnalazione.updateValueAndValidity();
    } else {
      // this.tipologiaSegnalazione.setValidators([]);
      this.segnalazioneForm.controls.tipologiaSegnalazione.setValue("");
      this.segnalazioneForm.controls.autorizzatore.setValue("");
      this.segnalazioneForm.controls.tipologiaSegnalazione.clearValidators();
      this.segnalazioneForm.controls.tipologiaSegnalazione.updateValueAndValidity();
    }
    //console.log(this.struttura.value);
  }

  selectStruttura(item: Struttura) {
    this.struttura.setValue(item);
    // console.log(this.struttura.value);
  }

  filterMails(event) {
    let filtered: any[] = [];
    for (let i = 0; i < this.utenteEmails.length; i++) {
      let resp = this.utenteEmails[i];

      if (resp.value.toLowerCase().indexOf(event.query.toLowerCase()) == 0) {
        filtered.push(resp.value);
      }
    }
    this.filteredMails = filtered;
  }

  selectMail(item: any) {
    this.mail.setValue(item);
    this.segnalazioneForm.updateValueAndValidity();
  }

  unselectMail() {
    this.mail.markAsTouched();
    this.mail.markAsDirty();
    this.segnalazioneForm.updateValueAndValidity();
  }

  clearMail() {
    this.mail.setValue(null);
    this.mail.markAsTouched();
    this.mail.markAsDirty();
    this.segnalazioneForm.updateValueAndValidity();
  }

  // public inputValidator(event: any) {
  //   // const pattern = this.emailRegex;
  //   // //debugger;
  //   // if (!pattern.test(event.target.value)) {
  //   //   event.target.value = event.target.value.replace(/[^\w-_@\.]/g, "");
  //   //   this.segnalazioneForm.updateValueAndValidity();
  //   // }

  //   const mailForm = new FormControl(event.target.value, Validators.pattern(this.emailRegex));
  //   if (mailForm.invalid || mailForm.errors?.pattern) {
  //     this.isEmailCorrect = false;
  //   } else {
  //     this.isEmailCorrect = true;
  //   }
  // }

  public async loadStruttura(az: any) {
    this.strutture = [];
    this.struttura.setValue("");
    this.segnalazioneForm.controls["struttura"].disable();
    this.utenteWithStruttureAndResponsabili.forEach((x) => {
      if (x.idAzienda.codice == az.codice) {
        if (x.utenteStrutturaList.length != 0) {
          x.utenteStrutturaList.forEach((element) => {
            this.disable = false;
            this.segnalazioneForm.controls["struttura"].enable();
            this.strutture.push(element.idStruttura);
            if (element.idAfferenzaStruttura.descrizione == "Diretta") {
              this.struttura.setValue(element.idStruttura);
            }
          });
        }
      }
    });
  }
}
