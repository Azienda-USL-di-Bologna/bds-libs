import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from "@angular/core";
import { CustomContactService, ProgressBarEvent } from "../services/custom-contact.service";
import {
  CategoriaContatto,
  Contatto,
  TipoContatto,
  Indirizzo,
  Utente,
  Persona,
  BaseUrls,
  BaseUrlType,
  ENTITIES_STRUCTURE,
  Email,
  TipoDettaglio,
  DettaglioContatto,
  Telefono,
  PermessoEntitaStoredProcedure,
  SqlSimilarityResults,
} from "@bds/internauta-model";
import { SelectionModes, Apps, SimilarityContact, FoundValue } from "../utils/app-constants";
import { UntypedFormGroup, UntypedFormControl, Validators } from "@angular/forms";
import { ConfirmationService, MessageService } from "primeng/api";
import { BatchOperation, BatchOperationTypes, NextSdrEntity } from "@bds/next-sdr";
import { UtenteUtilities, JwtLoginService } from "@bds/jwt-login";
import { Subscription } from "rxjs";
import { EntitiesLoaderService } from "../services/entities-loader.service";
import { PermessiContattoService } from "../services/permessi-contatto.service";
import { OggettonePermessiEntitaGenerator } from "@bds/common-tools";
import { Router, ActivatedRoute } from "@angular/router";
import { PermessiUtils } from "../utils/permessi-utils";

@Component({
    selector: "lib-contact-detail-merging",
    templateUrl: "./contact-detail-merging.component.html",
    styleUrls: ["./contact-detail-merging.component.scss"],
    standalone: false
})
export class ContactDetailMergingComponent implements OnInit, OnDestroy {
  selectedValue = new UntypedFormGroup({
    savngOption: new UntypedFormControl(Validators.minLength(1)),
  });

  public contatto: Contatto = null;
  public categoriaContattoEnum = CategoriaContatto;
  public tipoContattoEnum = TipoContatto;
  public selectionModesEnum = SelectionModes;
  public callerApp: Apps = Apps.NONE;

  public nomeAlternativo: string = null;
  public switchedNome: boolean = false;
  public cognomeAlternativo: string = null;
  public switchedCognome: boolean = false;
  public cfAlternativo: string = null;
  public switchedCf: boolean = false;
  public pivaAlternativo: string = null;
  public switchedPiva: boolean = false;
  public indirizziAlternativi: Indirizzo[];
  public displaySaveOption: boolean = false;
  public showAvvisoCompletamento: boolean = false;
  public permessiUtils: PermessiUtils;
  public entitiesPermettenda: any[] = []; //= [{categoria:'PERSONA', descrizioneCustom: 'Tizio Che Passa'}, {categoria:'PERSONA', descrizioneCustom: 'Altro Tizio Che Passa'}];
  public chosenEntity: any;
  public elementsFound: any[] = [];
  public soggettiPermettendaTemp: any[] = [];

  private selectionModeActive: SelectionModes = SelectionModes.OFF;

  @Input() originalId: number;
  @Input() public contattoOriginale: Contatto;
  @Input() similarId: number;
  @Input() public contattoSimile: Contatto;
  @Input() tellMeWhenFinished: boolean;
  @Output() dataLoaded = new EventEmitter<boolean>();
  utenteUtilities: UtenteUtilities;
  subscriptions: Subscription[] = [];

  constructor(
    private router: Router,
    public customContactService: CustomContactService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
    private loginService: JwtLoginService,
    private entitiesLoaderService: EntitiesLoaderService,
    private permissionManagerService: PermessiContattoService,
    private route: ActivatedRoute
  ) {}

  private isStessoRecapito(obj1, obj2) {
    const excludedKey: string[] = [
      "id",
      "version",
      "principale",
      "original",
      "idDettaglioContatto",
      "fk_idDettaglioContatto",
      "fk_idContatto",
    ];
    const keys = Object.keys(obj1);
    console.log("keys", keys);
    let isTheSame = true;
    for (const elementKey of keys) {
      if (!(excludedKey.indexOf(elementKey) > -1)) {
        console.log(
          `obj1[${elementKey}] !== obj2[${elementKey}]  =>  ${obj1[elementKey]} !== ${obj2[elementKey]}`,
          obj1[elementKey] !== obj2[elementKey]
        );
        if (obj1[elementKey] !== obj2[elementKey]) {
          console.log("non sono uguali");
          isTheSame = false;
          break;
        }
      }
    }
    console.log("isStessoRecapito?", isTheSame);
    return isTheSame;
  }

  private isElementAlreadyPresentInArrayDiRecapiti(listOfElements: any[], object: any): boolean {
    let trovato: boolean = false;
    for (const element of listOfElements) {
      if (this.isStessoRecapito(element, object)) {
        trovato = true;
        break;
      }
    }
    console.log("Recapito già presente?", trovato);
    return trovato;
  }

  addValuesFromSimilar() {
    console.log("addValuesFromSimilar");
    const listeDeiRecapitiContatto: string[] = ["emailList", "indirizziList", "telefonoList"];
    Object.keys(this.contattoSimile).forEach((key) => {
      if (this.contattoSimile[key] && key === "permessiContatto") {
        this.ciclaPermessiDaConttattoAndBuildaliPerNuovoInserimento(this.contattoSimile[key]);
      } else if (this.contattoSimile[key] && this.contattoSimile[key] instanceof Array) {
        /* console.log("key",e);
        console.log("is Array",this.contattoSimile[e]);
        console.log("got it?", this.contatto[e]); */
        let tempList = this.contattoSimile[key].slice();
        //console.log("array slice", tempList);

        if (!this.contatto[key]) {
          //console.log("is a new list", e);
          this.contatto[key] = new Array();
        }
        tempList.forEach((element) => {
          //console.log("element", element);
          let objectToAddToArray: any;
          if (typeof element === "object") {
            objectToAddToArray = Object.assign({}, element);
            objectToAddToArray["principale"] = false;
            objectToAddToArray["original"] = false;
            objectToAddToArray["deleted"] = false;
          } else {
            objectToAddToArray = element;
          }

          //console.log("push?", o);
          //console.log(`this.contatto[${key}].indexOf(objectToAddToArray) > -1`, objectToAddToArray, this.contatto[key].indexOf(objectToAddToArray) > -1);
          if (listeDeiRecapitiContatto.indexOf(key) > -1) {
            console.log("LISTA DA VERIFICARE", key);
          }
          if (
            objectToAddToArray &&
            !(this.contatto[key].indexOf(objectToAddToArray) > -1) &&
            listeDeiRecapitiContatto.indexOf(key) > -1
              ? !this.isElementAlreadyPresentInArrayDiRecapiti(this.contatto[key], objectToAddToArray)
              : true
          ) {
            //console.log("adding", o);
            this.contatto[key].push(objectToAddToArray);
          }
        });
      }
    });
  }

  private fillContactWithInitialFields(c: Contatto): void {
    c.categoria = this.categoriaContattoEnum.ESTERNO;
    c.idUtenteCreazione = { id: this.utenteUtilities.getUtente().id } as Utente;
    c.idPersonaCreazione = {
      id: this.utenteUtilities.getUtente().idPersona.id,
    } as Persona;
    c.provenienza = "baborg";
    c.modificabile = true;
    c.daVerificare = false;
    c.eliminato = false;
    c.idAziende = this.utenteUtilities.getUtente().aziendeAttive.map((azienda) => azienda.id);
    c.emailList = [];
    c.indirizziList = [];
    //c.gruppiDelContattoList = [];
    c.telefonoList = [];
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

  // SALVATAGGIO PERMESSI
  private managePermessiAndSave(contact: Contatto) {
    const permessiDaAggiungere = this.permissionManagerService.parseAddedContactsPermessionsToEntitaStoreProcedure(
      this.entitiesPermettenda,
      contact
    );
    this.managePermessiDiUnContatto(permessiDaAggiungere);
  }

  private isIdProvenienzaSoggettoAlreadyInEntitiesPermettenda(idProvenienza: number) {
    console.log("isIdProvenienzaSoggettoAlreadyInEntitiesPermettenda", idProvenienza);
    console.log("actual list...", this.entitiesPermettenda);

    let isAlreadyPresent = false;
    for (var i = 0; i < this.soggettiPermettendaTemp.length; i++) {
      console.log("this.soggettiPermettendaTemp[i]", this.soggettiPermettendaTemp[i]);

      if (this.soggettiPermettendaTemp[i]["id_provenienza"] === idProvenienza) {
        isAlreadyPresent = true;
        break;
      }
    }
    console.log("RETURN", isAlreadyPresent);

    return isAlreadyPresent;
  }

  private loadBuildAndAddSoggettoForEntitiesPermettenda(soggettoPermesso: any) {
    console.log("loadBuildAndAddSoggettoForEntitiesPermettenda", soggettoPermesso);

    if (this.isIdProvenienzaSoggettoAlreadyInEntitiesPermettenda(soggettoPermesso["id_provenienza"])) {
      console.log("Il soggetto è già presente nei permessi da aggiungere");
      return;
    } else {
      this.soggettiPermettendaTemp.push(soggettoPermesso);
    }

    let idProvenienza = soggettoPermesso["id_provenienza"];
    let table = soggettoPermesso["table"];

    this.entitiesLoaderService.getEntityByIdAndTable(idProvenienza, table).then((res) => {
      console.log("Risultato chiamata", res);

      if (res["results"]) {
        let soggettoEntita = res["results"][0];
        let descrizioneCustomVar, categoriaVar;
        if (table === "strutture") {
          descrizioneCustomVar = `${soggettoEntita.nome} [${soggettoEntita.codice}]`;
          categoriaVar = this.categoriaContattoEnum.STRUTTURA;
        } else {
          let aziendeString = "";
          soggettoEntita.utenteList.forEach((utente, index) => {
            if (!!utente.attivo) {
              if (index > 0 && aziendeString !== "") {
                aziendeString += `, ${utente.idAzienda.aoo}`;
              } else {
                aziendeString += `${utente.idAzienda.aoo}`;
              }
            }
          });
          descrizioneCustomVar = `${soggettoEntita.descrizione} [${aziendeString}]`;
          categoriaVar = this.categoriaContattoEnum.PERSONA;
        }
        soggettoEntita["descrizioneCustom"] = descrizioneCustomVar;
        soggettoEntita["categoria"] = categoriaVar;
        console.log("aggiungo", soggettoEntita);
        this.entitiesPermettenda.push(soggettoEntita);
      } else {
        console.warn(
          `Non ho trovato l'entità con id_provenienza ${idProvenienza} a cui è attribuito il permesso dalla tabella ${table}`
        );
      }
    });

    /*
     if(soggettoPermesso['table'] === 'strutture'){
      this.entitiesLoaderService.getStrutturaById(soggettoPermesso['id_provenienza']).then( 
        strutturaRes => {
          if(strutturaRes['results']){
            console.log("STRUTTURA CARICATA", strutturaRes['results'][0]);
            let struttura = strutturaRes['results'][0];
            struttura['descrizioneCustom'] = struttura.nome + ' [' + struttura.codice + ']'
						struttura['categoria'] = this.categoriaContattoEnum.STRUTTURA;
            
          }
          else{
            console.warn("Non ho trovato la struttura a cui è attribuito il permesso")
          }
          
        }
      )
    }
    else{
      this.entitiesLoaderService.getPersonaById(soggettoPermesso['id_provenienza']).then(
        personaRes => {
          if(personaRes['results']){
            console.log("PERSONA CARICATA", personaRes['results'][0]);
            let persona = personaRes['results'][0];
            persona['descrizioneCustom'] = persona.descrizione + " [" + persona.codiceFiscale + "]";
            persona['categoria'] = this.categoriaContattoEnum.PERSONA;
            this.entitiesPermettenda.push(persona)
          }
          else{
            console.warn("Non ho trovato la persona a cui è attribuito il permesso")
          }
        }
      )
    } 
    */
  }

  private ciclaPermessiDaConttattoAndBuildaliPerNuovoInserimento(permessi: any[]) {
    console.log("ciclaPermessiDaConttattoAndBuildaliPerNuovoInserimento", permessi);

    permessi.forEach((permesso) => {
      console.log("permesso", permesso);
      const soggetto = permesso["soggetto"];
      console.log("soggetto", soggetto);
      this.loadBuildAndAddSoggettoForEntitiesPermettenda(soggetto);
    });
  }

  buildNewContatto() {
    console.log("buildNewContatto()");

    if (this.contattoOriginale) {
      this.contatto = new Contatto();
      Object.keys(this.contattoOriginale).forEach((key) => {
        console.log(
          `key=${key}  value=${this.contattoOriginale[key]} type=${typeof this.contattoOriginale[key]} isArray=${this.contattoOriginale[key] instanceof Array} `
        );
        if (this.contattoOriginale[key] && key === "permessiContatto") {
          this.ciclaPermessiDaConttattoAndBuildaliPerNuovoInserimento(this.contattoOriginale[key]);
        } else if (this.contattoOriginale[key] && key !== "id") {
          if (this.contattoOriginale[key] instanceof Array) {
            let tempList = Array.from(this.contattoOriginale[key]);
            this.contatto[key] = new Array();
            tempList.forEach((element) => {
              let objectToAddToArray: any;
              if (typeof element === "object") {
                objectToAddToArray = Object.assign({}, element);
                objectToAddToArray["original"] = true;
                objectToAddToArray["deleted"] = false;
              } else {
                objectToAddToArray = element;
              }
              this.contatto[key].push(objectToAddToArray);
            });
          } else if (typeof this.contattoOriginale[key] === "object") {
            this.contatto[key] = Object.assign({}, this.contattoOriginale[key]);
          } else {
            this.contatto[key] = this.contattoOriginale[key];
          }
        }
      });
      //console.log("Setto i dati ricavati dal contatto simile");

      this.nomeAlternativo = this.contattoSimile.nome;
      this.cognomeAlternativo = this.contattoSimile.cognome;
      this.cfAlternativo = this.contattoSimile.codiceFiscale;
      this.pivaAlternativo = this.contattoSimile.partitaIva;

      this.addValuesFromSimilar();

      // se sono vuoti nel primo ma non nel secondo, li scambio
      if (!this.contatto.nome && !!this.nomeAlternativo) {
        this.switchValue("nome");
      }
      if (!this.contatto.cognome && !!this.cognomeAlternativo) {
        this.switchValue("cognome");
      }
      if (!this.contatto.codiceFiscale && !!this.cfAlternativo) {
        this.switchValue("cf");
      }
      if (!this.contatto.partitaIva && !!this.pivaAlternativo) {
        this.switchValue("piva");
      }
    } else {
      console.log("La funzione di caricamento del contatto è ancora da implementare");
    }
    console.log("new merged contatto", this.contatto);
  }

  ngOnInit() {
    console.log("this.tellMeWhenFinished", this.tellMeWhenFinished);
    console.log("constructor lib-contact-detail-merging");
    this.subscriptions.push(
      this.loginService.loggedUser$.subscribe((u: UtenteUtilities) => {
        if (u) {
          this.utenteUtilities = u;
        }
      })
    );
    this.subscriptions.push(
      this.customContactService.selectionModeActive.subscribe((selectionModeActive: SelectionModes) => {
        this.selectionModeActive = selectionModeActive;
      })
    );
    this.buildNewContatto();
    if (this.tellMeWhenFinished) {
      console.log("HO FINITO!!!");
      this.dataLoaded.emit(true);
    }
  }

  switchValue(field: string) {
    console.log("Change", field);
    var temp = null;
    if (field === "nome") {
      temp = this.contatto.nome;
      this.contatto.nome = this.nomeAlternativo;
      this.nomeAlternativo = temp;
      this.switchedNome = !this.switchedNome;
    } else if (field === "cognome") {
      temp = this.contatto.cognome;
      this.contatto.cognome = this.cognomeAlternativo;
      this.cognomeAlternativo = temp;
      this.switchedCognome = !this.switchedCognome;
    } else if (field === "cf") {
      temp = this.contatto.codiceFiscale;
      this.contatto.codiceFiscale = this.cfAlternativo;
      this.cfAlternativo = temp;
      this.switchedCf = !this.switchedCf;
    } else if (field === "piva") {
      temp = this.contatto.partitaIva;
      this.contatto.partitaIva = this.pivaAlternativo;
      this.pivaAlternativo = temp;
      this.switchedPiva = !this.switchedPiva;
    }
  }

  handleDelete(element: any) {
    element["deleted"] = !element["deleted"];
  }

  public removeZoneFromTime(date: string): string {
    return date.replace(/\[\w+\/\w+\]$/, "");
  }

  handleMerge(action: string) {
    if (action === "save") {
      console.log("SAVE");
      this.displaySaveOption = true;
    } else {
      console.log("CLOSE");
      this.customContactService.manageShowPopupMergeContatti(false);
    }
  }

  saveMergeOption(): void {
    console.log("saveMergeOption");
    this.displaySaveOption = false;
    const batchOperation: BatchOperation[] = [];

    console.log("this.contattoOriginale.provenienza", this.contattoOriginale.provenienza);
    batchOperation.push({
      id: this.contattoOriginale.id,
      operation: BatchOperationTypes.UPDATE,
      entityPath: BaseUrls.get(BaseUrlType.Rubrica) + "/" + ENTITIES_STRUCTURE.rubrica.contatto.path,
      entityBody: {
        eliminato: this.contattoOriginale.provenienza !== "IPA",
        version: this.contattoOriginale.version,
      } as Contatto,
      additionalData: null,
      returnProjection: null,
    });
    console.log("this.contattoSimile.provenienza", this.contattoSimile.provenienza);

    batchOperation.push({
      id: this.contattoSimile.id,
      operation: BatchOperationTypes.UPDATE,
      entityPath: BaseUrls.get(BaseUrlType.Rubrica) + "/" + ENTITIES_STRUCTURE.rubrica.contatto.path,
      entityBody: { eliminato: this.contattoSimile.provenienza !== "IPA", version: this.contattoSimile.version } as Contatto,
      additionalData: null,
      returnProjection: null,
    });

    const newContact = new Contatto();
    this.fillContactWithInitialFields(newContact);
    newContact.descrizione = this.contatto.descrizione;
    newContact.nome = this.contatto.nome;
    newContact.cognome = this.contatto.cognome;
    newContact.ragioneSociale = this.contatto.ragioneSociale;
    newContact.codiceFiscale = this.contatto.codiceFiscale;
    newContact.partitaIva = this.contatto.partitaIva;
    newContact.tipo = this.contatto.tipo;
    newContact.riservato = !!this.contatto.riservato; // potrebbe ancora essere null
    newContact.categoria = this.contatto.categoria;

    if (this.contatto.emailList) {
      this.contatto.emailList.forEach((e) => {
        if (!e["deleted"]) {
          const newMail: Email = new Email();
          newMail.email = e.email;
          newMail.descrizione = e.descrizione;
          newMail.principale = e.principale;
          newMail.tipo = e.tipo;
          newMail.pec = e.pec;
          newMail.provenienza = e.provenienza;
          newMail.idDettaglioContatto = {
            descrizione: e.email,
            principale: e.principale,
            tipo: TipoDettaglio.EMAIL,
          } as DettaglioContatto;
          console.log("Pusho newMail", newMail);
          newContact.emailList.push(newMail);
        }
      });
    }

    if (this.contatto.indirizziList) {
      this.contatto.indirizziList.forEach((e) => {
        if (!e["deleted"]) {
          const newIndirizzo: Indirizzo = new Indirizzo();
          Object.keys(e).forEach((key) => {
            if (key !== "id" && key !== "idContatto" && key !== "idDettaglioContatto" && !key.startsWith("fk_")) {
              console.log("indirizzo key", key);
              newIndirizzo[key] = e[key];
            }
          });
          newIndirizzo.idDettaglioContatto = {
            descrizione: e.via + " " + e.civico + ", " + e.cap + " " + e.comune + " (" + e.provincia + ") " + e.nazione,
            principale: e.principale,
            tipo: TipoDettaglio.INDIRIZZO_FISICO,
          } as DettaglioContatto;
          console.log("pusho newIndirizzo", newIndirizzo);
          newContact.indirizziList.push(newIndirizzo);
        }
      });
    }

    if (this.contatto.telefonoList) {
      this.contatto.telefonoList.forEach((e) => {
        if (!e["deleted"]) {
          const newTel: Telefono = new Telefono();
          Object.keys(e).forEach((key) => {
            if (key != "id" && key != "idContatto" && key != "idDettaglioContatto" && !key.startsWith("fk_")) {
              console.log("Telefono key", key);
              newTel[key] = e[key];
            }
          });
          newTel.idDettaglioContatto = {
            descrizione: e.numero,
            principale: e.principale,
            tipo: TipoDettaglio.TELEFONO,
          } as DettaglioContatto;
          console.log("Pusho Telefono", newTel);
          newContact.telefonoList.push(newTel);
        }
      });
    }
    if (this.contatto.idAziende) {
      this.contatto.idAziende.forEach((azienda) => {
        if (!(newContact.idAziende.indexOf(azienda) > -1)) {
          newContact.idAziende.push(azienda);
        }
      });
    }

    let foundSimilar: SimilarityContact[];

    this.customContactService.getSimilarities(newContact).subscribe(
      (res) => {
        // console.log("rubrica get similarities DATA :", res);
        if (res !== null) {
          foundSimilar = this.parseFoundSimilarContacts(res, 0.3);
          if (foundSimilar.length > 0) {
            newContact.daVerificare = true;
          } else {
            // Non ho trovato contatti simili e quindi posso procedere al salvataggio
            newContact.daVerificare = false;
            // console.log("Niente contatti simili");
          }
          // console.log("this.foundSimilar", this.foundSimilar);
          /* 
          // console.log("parse result: ", this.foundSimilar);
          // Ho trovato dei contatti simili e li propongo all'utente
          if (this.foundSimilar.length === 0) {
            this.updateContact(newContact);
          } else {
            this.customContactService.manageProgressBar({enable: false, caller: "SAVE_CONTACT"} as ProgressBarEvent);
            this.similaritiesAlreadyChecked = true;
                // newContact.daVerificare = true;
          } 
          */
        }
        batchOperation.push({
          operation: BatchOperationTypes.INSERT,
          entityPath: BaseUrls.get(BaseUrlType.Rubrica) + "/" + ENTITIES_STRUCTURE.rubrica.contatto.path,
          entityBody: newContact as NextSdrEntity,
          additionalData: {
            Merge: JSON.stringify({
              contattoUno: {
                id: this.contattoOriginale.id.toString(),
                descrizione: this.contattoOriginale.descrizione.toString(),
              },
              contattoDue: { id: this.contattoSimile.id.toString(), descrizione: this.contattoSimile.descrizione.toString() },
            }),
          },
        } as BatchOperation);

        this.customContactService.manageProgressBar({ enable: true, caller: "MERGE_CONTACTS" } as ProgressBarEvent);

        this.subscriptions.push(
          this.customContactService.batchHttpCall(batchOperation).subscribe((res: BatchOperation[]) => {
            this.customContactService.manageProgressBar({ enable: false, caller: "MERGE_CONTACTS" } as ProgressBarEvent);
            this.messageService.add({ severity: "success", summary: "Successo", detail: `Salvataggio avvenuto con successo.` });
            console.log("Res...", res);
            for (let executedBatchOperation of res) {
              console.log("executedBatchOperation", executedBatchOperation);
              if (executedBatchOperation["operation"] === BatchOperationTypes.INSERT) {
                let contact = executedBatchOperation["entityBody"] as Contatto;
                console.log("salvo i permessi su questo contatto", contact);
                this.managePermessiAndSave(contact);
                // console.log("-------------------------------------------------",contact.id);
                this.router.navigate(["../detail", { id: contact.id, categoria: contact.categoria }], {
                  relativeTo: this.route,
                  queryParams: {
                    mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal",
                    from: this.callerApp,
                  },
                });
              }
            }
            this.customContactService.manageShowPopupMergeContatti(false);
          })
        );
      },
      (err) => {
        // console.log("rubrica get similarities ERROR: ", err);
        this.messageService.add({
          severity: "error",
          summary: "Errore",
          detail: "Errore durante la ricerca dei contatti simili. Contattare Babelcare",
        });
      }
    );
  }

  annullaPreSalvataggio() {
    this.displaySaveOption = false;
  }

  private parseFoundSimilarContacts(foundSimilar: SqlSimilarityResults, distance: number) {
    let contactSimilar: SimilarityContact[] = [];
    const contactsWithMinDistance = {};

    if (!Object.entries) {
      Object.entries = function (obj) {
        var ownProps = Object.keys(obj),
          i = ownProps.length,
          resArray = new Array(i); // preallocate the Array
        while (i--) resArray[i] = [ownProps[i], obj[ownProps[i]]];

        return resArray;
      };
    }

    let foundSimilarEntries = Object.entries(foundSimilar);

    for (const [key, value] of foundSimilarEntries) {
      if (value !== null) {
        for (const result of value) {
          if (+result.distance_lev < +distance) {
            contactsWithMinDistance[result.idContact] =
              contactsWithMinDistance[result.idContact] !== undefined
                ? Math.min(+contactsWithMinDistance[result.idContact], +result.distance_lev)
                : +result.distance_lev;
            const newFoundValue = new FoundValue(result.field, result.foundValue, key, +result.distance_lev, +result.similarity);
            const findContact: boolean = contactSimilar.some((user: SimilarityContact) => {
              return user.id === parseInt(result.idContact);
            });
            if (!findContact) {
              const newSimilarityContact = new SimilarityContact(
                result.idContact,
                result.contact.descrizione,
                result.contact.categoria,
                contactsWithMinDistance[result.idContact],
                [newFoundValue]
              );
              this.updateContacts(contactSimilar, findContact, result.idContact, newSimilarityContact);
            } else {
              this.updateContacts(contactSimilar, findContact, result.idContact, newFoundValue);
            }
          }
        }
      }
    }
    return this.keepOnlyTheMostSimilar(contactSimilar, contactsWithMinDistance);
  }

  /**
   * Prende in input i contatti simili trovati e parsati più un array che contiene per ogni contatto la distance minore.
   * Resituisce di nuovo i contatti simili ma filtrandoli per quelli più rilevanti.
   * @param contacts
   * @param contactsWithMinDistance
   */
  private keepOnlyTheMostSimilar(contacts: SimilarityContact[], contactsWithMinDistance: any): SimilarityContact[] {
    if (contacts.length > 3) {
      const idContacts = [];
      let distances = [];
      for (const key in contactsWithMinDistance) {
        const max = distances.length > 0 ? Math.max(...distances) : 1;
        if (contactsWithMinDistance[key] <= max) {
          distances.push(contactsWithMinDistance[key]);
          if (distances.length > 3) {
            const filteredDistances = distances.filter((d) => d < max);
            if (filteredDistances.length === 3) {
              distances = filteredDistances;
            }
          }
        }
      }
      for (const key in contactsWithMinDistance) {
        if (distances.indexOf(contactsWithMinDistance[key]) > -1) {
          idContacts.push(+key);
        }
      }
      contacts = contacts.filter((c) => {
        return idContacts.indexOf(c.id) > -1;
      });
    }
    return contacts;
  }

  /**
   * Aggiunge il similarContact alla lista di contatti simili.
   * Se il cotnatto c'era già, aggiunge solo la similarità.
   * @param collections
   * @param foundUser
   * @param id
   * @param value
   */
  private updateContacts(collections: SimilarityContact[], contactFound: boolean, id: number, similarContact: any) {
    if (!contactFound) {
      collections.push(similarContact);
    } else {
      for (const collection of collections) {
        if (collection.id === id) {
          collection.similarities.push(similarContact);
        }
      }
    }
  }

  onSelectContattoScelto(selectedContact: any) {
    let isPermessoAdded = false;
    if (!!this.entitiesPermettenda && this.entitiesPermettenda.length > 0) {
      isPermessoAdded = this.entitiesPermettenda.some((added) => added.descrizioneCustom === selectedContact.descrizioneCustom);
    }

    if (!isPermessoAdded) {
      selectedContact.propagaSoggetto = false;
      this.entitiesPermettenda.push(selectedContact);
    } else {
      this.messageService.add({
        severity: "warn",
        summary: "Attenzione",
        detail: "Il contatto è già stato selezionato.",
      });
    }
    requestAnimationFrame(() => (this.chosenEntity = null));
  }

  loadPersoneAndStrutture(query: string) {
    let array = [];
    return new Promise((res) => {
      this.entitiesLoaderService.personeLookUp(query, this.utenteUtilities.getUtente().aziendeAttive).then(
        (personeResult: any) => {
          array = personeResult.results;
          array.forEach((persona) => {
            let aziendeString = "";
            persona.utenteList.forEach((utente, index) => {
              if (!!utente.attivo) {
                if (index > 0 && aziendeString !== "") {
                  aziendeString += `, ${utente.idAzienda.aoo}`;
                } else {
                  aziendeString += ` ${utente.idAzienda.aoo}`;
                }
              }
            });
            persona["descrizioneCustom"] = `${persona.descrizione} [${aziendeString}]`;
            persona["categoria"] = this.categoriaContattoEnum.PERSONA;
          });

          //console.log("personeResult", personeResult);
          this.entitiesLoaderService.struttureLookUp(query, this.utenteUtilities.getUtente().aziendeAttive).then(
            (resStrutture: any) => {
              //console.log("resStrutture", resStrutture);
              resStrutture.results.forEach((struttura) => {
                struttura["descrizioneCustom"] = struttura.nome + " [" + struttura.codice + "]";
                struttura["categoria"] = this.categoriaContattoEnum.STRUTTURA;
              });
              array = array.concat(resStrutture.results);
              //console.log("array", array);
              res(array);
            },
            (err) => {
              console.error("errore in loadPersoneAndStrutture: load strutture");
            }
          );
        },
        (err) => {
          console.error("errore in loadPersoneAndStrutture: load persone");
        }
      );
    });
  }

  /**
   * Si occupa della ricerca di contatti.
   * @param event
   */
  public searchEntitaByNome(event): void {
    this.loadPersoneAndStrutture(event.query).then((res: any) => {
      this.elementsFound = res;
      this.elementsFound.sort((a, b) => (a["descrizioneCustom"] > b["descrizioneCustom"] ? 1 : -1));
    });
  }

  togliDaPermessiDaAggiungere(addendum: any) {
    this.entitiesPermettenda = this.permessiUtils.togliDaPermessiDaAggiungere(addendum, this.entitiesPermettenda);

    //const index = this.entitiesPermettenda.indexOf(addendum, 0);
    //if (index > -1) {
    //this.entitiesPermettenda.splice(index, 1);
    //}
  }

  // NB: questa è richiamata dall'HTML per avere un dato calcolato live: viene eseguita un sacco di volte...
  // quindi, NON inserire log!!!
  public getNumeroUtentiPermesso(additionalData: any, contenutoRichiesto: string): string {
    let valToReturn = null;
    if (additionalData) {
      switch (contenutoRichiesto) {
        case "utentiStruttura":
          valToReturn = JSON.parse(additionalData).count_utenti_struttura;
          break;
        case "utentiRamificazione":
          valToReturn =
            JSON.parse(additionalData).count_utenti_struttura + JSON.parse(additionalData).count_utenti_strutture_figlie;
          break;
      }
    }
    return valToReturn;
  }

  ngOnDestroy(): void {
    console.log("lib-contact-detail-merging destroyed, goodbye");
    this.subscriptions.forEach((s) => {
      s.unsubscribe();
    });
    this.subscriptions = [];
    this.displaySaveOption = false;
  }
}
