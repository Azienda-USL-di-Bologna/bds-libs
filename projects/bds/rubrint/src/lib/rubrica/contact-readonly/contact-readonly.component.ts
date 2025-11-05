import { Component, OnInit, Input, OnDestroy } from "@angular/core";
import { ActivatedRoute, Params, Router, NavigationStart, NavigationEnd } from "@angular/router";
import {
  ContattoService,
  CategoriaContatto,
  Contatto,
  ENTITIES_STRUCTURE,
  TipoContatto,
  UtenteStruttura,
  SqlSimilarityResults,
  KrintFilterOptions,
  TipoDettaglio,
  Indirizzo,
  Email,
  ProvenienzaContattoEnum,
  Azienda,
} from "@bds/internauta-model";
import { FiltersAndSorts, FilterDefinition, FILTER_TYPES, ForeignKey } from "@bds/next-sdr";
import { SimilarityContact, SelectionModes, Apps, FoundValue, VisualizationRequest } from "../utils/app-constants";
import { CustomContactService } from "../services/custom-contact.service";
import { Subscription } from "rxjs";
import { ContactListService } from "./../contacts-list-filters/contacts-list.service";
import { ConfirmationService, MessageService } from "primeng/api";
import { Dialog } from "primeng/dialog";
import { RubricaVisualizerService } from "../services/rubrica-visualizer.service";
import { JwtLoginService, UtenteUtilities } from "@bds/jwt-login";

@Component({
  selector: "app-contact-readonly",
  templateUrl: "./contact-readonly.component.html",
  styleUrls: ["./contact-readonly.component.scss"],
  standalone: false,
})
export class ContactReadonlyComponent implements OnInit, OnDestroy {
  public provenienzaContattoEnum = ProvenienzaContattoEnum;

  private subscriptions: Subscription[] = [];
  public showLogs = false;
  public krintFilterOptions: KrintFilterOptions;
  public categoriaContattoEnum = CategoriaContatto;
  public tipoDettaglioEnum = TipoDettaglio;
  public contactCategory: CategoriaContatto;
  public contatto: Contatto = new Contatto();
  public _contactSimilar: SimilarityContact = null;
  public tipoContattoEnum = TipoContatto;
  public visualizationRequestEnum = VisualizationRequest;
  public selectionModeActive: SelectionModes = SelectionModes.OFF; // Quando true la rubrica è usata da pico/dete/deli per la selezione di destinatari
  public selectionModesEnum = SelectionModes;
  public callerApp: Apps = Apps.NONE;
  public visualizationRequest: VisualizationRequest[] = [];
  public foundSimilar: SimilarityContact[];
  public displayMegeContattiPopup: boolean = false;
  public changeFilterOnFilterBarAndLoadData: boolean = false;
  public navigating: boolean = false;
  public spinnerAttivo: boolean = false;
  private utenteUtilities: UtenteUtilities;
  public aziendaLogin: Azienda;
  public tipologieAzienda: any = [
    { name: "Azienda Privata", value: TipoContatto.AZIENDA },
    {
      name: "Pubblica Amministrazione Italiana",
      value: TipoContatto.PUBBLICA_AMMINISTRAZIONE_ITALIANA,
    },
    {
      name: "Pubblica Amministrazione Estera",
      value: TipoContatto.PUBBLICA_AMMINISTRAZIONE_ESTERA,
    },
    {
      name: "Terzo Settore",
      value: TipoContatto.TERZO_SETTORE,
    },
  ];
  public tipoAzienda: any;

  @Input() set contactSimilar(contact: SimilarityContact) {
    // console.log("inside settte of contactSimilar: ", contact);
    if (contact) {
      this._contactSimilar = contact;
    }
  }
  get contactSimilar(): SimilarityContact {
    return this._contactSimilar;
  }

  constructor(
    private route: ActivatedRoute,
    private contatctService: ContattoService,
    private router: Router,
    public customContactService: CustomContactService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private contactListService: ContactListService,
    public rubricaVisualizer: RubricaVisualizerService,
    private loginService: JwtLoginService
  ) {
    this.subscriptions.push(
      this.customContactService.selectionModeActive.subscribe((selectionModeActive: SelectionModes) => {
        // this.selectedContacs = selectedContacs;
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
        }
      })
    );
    this.subscriptions.push(
      this.customContactService.showPopupMergeContatti.subscribe((show: boolean) => (this.displayMegeContattiPopup = show))
    );
    this.subscriptions.push(
      this.loginService.loggedUser$.subscribe((u: UtenteUtilities) => {
        if (u) {
          this.utenteUtilities = u;
          this.aziendaLogin = this.utenteUtilities.getUtente().aziendaLogin;
        }
      })
    );
  }

  //controlla se nel gruppo è presente un contatto esterno
  get isContattoEsternoPresent(): boolean {
    return this.contatto.contattiDelGruppoList?.some((c) => c.idContatto.categoria !== CategoriaContatto.STRUTTURA);
  }

  //controlla se nel gruppo è presente un contatto struttura appartenente a una azienda diversa da quella loggata
  get isStrutturaDiAziendaNonLoggataPresent(): boolean {
    return this.contatto.contattiDelGruppoList?.some(
      (c) => c.idContatto.categoria === CategoriaContatto.STRUTTURA && !c.idContatto.idAziende?.includes(this.aziendaLogin.id)
    );
  }

  ngOnInit() {
    if (!this.contactSimilar) {
      this.route.params.subscribe((params: Params) => {
        // console.log("inside read only contact, need to load contact from params: ",params);
        if (params.id) {
          this.spinnerAttivo = true;

          this.loadContact(params.id, params.categoria);
          if (params.categoria !== "GRUPPO") {
            this.loadContactDomicilioDigitale(params.id);
          }
        }
      });
    } else {
      // console.log("inside read only contact, need to load similar contact", this.contactSimilar);
      this.loadContact(this.contactSimilar.id, this.contactSimilar.categoria);
    }
    this.subscriptions.push(
      this.contactListService.changeFilterOnFilterBarAndLoadData$.subscribe((status: boolean) => {
        this.changeFilterOnFilterBarAndLoadData = status;
      })
    );

    this.subscriptions.push(
      this.router.events.subscribe((event) => {
        if (event instanceof NavigationStart) {
          this.navigating = true;
          // console.log("navigating", this.navigating);
        }
        if (event instanceof NavigationEnd) {
          this.navigating = false;
          // console.log("navigating", this.navigating);
        }
      })
    );
  }

  private getRightProjection(categoria: string): string {
    return categoria === CategoriaContatto.GRUPPO
      ? ENTITIES_STRUCTURE.rubrica.contatto.customProjections.CustomContattoGruppoDetail
      : categoria === CategoriaContatto.ESTERNO
      ? ENTITIES_STRUCTURE.rubrica.contatto.customProjections.CustomContattoEsternoDetail
      : categoria === CategoriaContatto.PERSONA
      ? "CustomContattoPersonaDetail"
      : null;
  }

  // contatto.idPersona.utenteList[0].idAzienda.descrizione
  // contatto.idPersona.utenteList[0].utenteStrutturaList[0]
  //		.idAfferenzaStruttura.id
  //		.idStruttura.nome

  private loadContact(id: number, categoria: string): void {
    this.showLogs = false;
    this.krintFilterOptions = null;
    const filtersAndSorts: FiltersAndSorts = new FiltersAndSorts();
    filtersAndSorts.addFilter(new FilterDefinition("id", FILTER_TYPES.not_string.equals, id));
    /* filtersAndSorts.addAdditionalData(new AdditionalDataDefinition("daVerificare", "true"));
		filtersAndSorts.addAdditionalData(new AdditionalDataDefinition("protocontatto", "true")); */
    const projection = this.getRightProjection(categoria);
    // console.log("this.getRightProjection(categoria)", projection);
    if (categoria === CategoriaContatto.PERSONA) {
      //filtersAndSorts.addSort(new SortDefinition("idPersona.utenteList.utenteStrutturaList.idAfferenzaStruttura.id", SORT_MODES.asc));
      //filtersAndSorts.addSort(new SortDefinition("idPersona.utenteList.utenteStrutturaList.idDettaglioContatto.principale", SORT_MODES.desc));
      //filtersAndSorts.addSort(new SortDefinition("idPersona.utenteList.utenteStrutturaList.idStruttura.nome", SORT_MODES.desc));
    }
    this.customContactService.manageProgressBar({
      enable: true,
      caller: "LOAD_CONTACT_READONLY",
    });
    this.subscriptions.push(
      this.contatctService.getData(projection, filtersAndSorts, null, null).subscribe((res) => {
        this.customContactService.manageProgressBar({
          enable: false,
          caller: "LOAD_CONTACT_READONLY",
        });
        this.contatto = res.results[0];
        // Gestione specifica dei contatti PERSONA
        if (categoria === CategoriaContatto.PERSONA) {
          this.contatto.idPersona.utenteList.forEach((u) => {
            u.utenteStrutturaList.sort((a, b) => {
              if (a.idDettaglioContatto?.principale) return -1;
              if (b.idDettaglioContatto?.principale) return 1;
              return 0;
            });
            u.utenteStrutturaList.forEach((us) => {
              // Faccio questo perché così replico un modo di ottenere l'idStruttura a partire dal dettaglio.
              // Serve per la scelta dei destinatari. Un altro modo di farlo, più bello sarebbe cambiare la projection.
              // Il fatto è che la projection come è ora rispecchia anche le projection per i contatti di categoria Esterno.
              // Per questo nell'indecisione lascio così.
              // Inoltre questa projection a differenza di contatto->dettagliContattiList->utenteStruttura mi permette di
              // avere la distinzione delle varie appartenenze per azienda in modo immediato.
              // inserisco l'id struttura sotto utenteStruttura.fk_idStruttura perché così il luogo dell'id sarà identico al
              // luogo dell'id quando la scelta del destinatario non avviene qui sul dettaglio ma direttamente dalla lista contatti.
              const utenteStruttura: UtenteStruttura = new UtenteStruttura();
              const fk_idStruttura: ForeignKey = new ForeignKey();
              fk_idStruttura.id = us.idStruttura.id;
              utenteStruttura.fk_idStruttura = fk_idStruttura;
              if (us.idDettaglioContatto) {
                us.idDettaglioContatto.utenteStruttura = utenteStruttura;
              }
            });
          });
        } else if (categoria === CategoriaContatto.ESTERNO) {
          /**
           * Setto sul dettaglio contatto i dati dell'indirizzo perchè così ottengo uniformita dal punto di vista del dato che
           * viene passato al componente contact-selection. In particolare per l'indirizzo oltre al dettaglio contatto servono
           * i valori specifii cap, via etc perchè le vecchie app salvato l'indirizzo diviso in due righe per una milgiore
           * visualizzazione.
           */
          if (this.isAnAziendaTipe(this.contatto.tipo)) {
            this.tipoAzienda = this.tipologieAzienda.filter((x) => x.value == this.contatto.tipo)[0].name;
          }
          if (this.contatto.indirizziList) {
            this.contatto.indirizziList.forEach((i) => {
              i.idDettaglioContatto.indirizzo = {
                cap: i.cap,
                via: i.via,
                civico: i.civico,
                nazione: i.nazione,
                comune: i.comune,
                provincia: i.provincia,
              } as Indirizzo;
            });
          }
        }
        this.contactListService.broadcastCreatedOrEditedContactFromContactReadOnlyComponent(this.contatto);
        // this.navigating = false;
        // console.log("navigating", this.navigating);

        // find similar if
        if (!!this.contatto.daVerificare && this.contatto.categoria != CategoriaContatto.GRUPPO) {
          this.customContactService.getSimilarities(this.contatto).subscribe(
            (res: SqlSimilarityResults) => {
              // console.log("rubrica get similarities DATA :", res);
              if (res !== null) {
                // console.log(res);
                this.foundSimilar = this.parseFoundSimilarContacts(res, 1);
                // console.log({ foundSimilarParsed: this.foundSimilar });
              } else {
                // Non ho trovato contatti simili e quindi
              }
            },
            () => {
              // console.log("rubrica get similarities ERROR: ", err);
              this.messageService.add({
                severity: "error",
                summary: "Errore",
                detail: "Errore durante la ricerca dei contatti simili.",
              });
            }
          );
        }

        if (this.contactSimilar) {
          this.contactSimilar.contattoCaricato = this.contatto;
          this.fillContactWithSimilarityInformation();
        }

        this.spinnerAttivo = false;

        // console.log({readonlyContatto: this.contatto });
      })
    );
  }

  /**
   * Faccio una chiamata al backend per il domicilio digitale.
   * Mi può restituire fino a due dettagli contatto: uno che è il domicilio digitale vero e l'altro che può essere un domicilio digitale vecchio
   * quindi, devo aggiungere alla lista dei dettagli contatti quello nuovo e togliere il flag a quello vecchio.
   */
  private loadContactDomicilioDigitale(idContatto: number): void {
    console.log(idContatto);
    this.subscriptions.push(
      this.customContactService.getDomicilioDigitaleContatto(idContatto).subscribe({
        next: (data: any) => {
          const emailTornate: Email[] = data;
          if (emailTornate && emailTornate.length > 0) {
            emailTornate.forEach((email) => {
              const emailDaAggiornare = this.contatto.emailList?.find((email) => email.id === email.id);
              if (emailDaAggiornare && email.idDettaglioContatto) {
                emailDaAggiornare.idDettaglioContatto.version = email.idDettaglioContatto.version;
                emailDaAggiornare.idDettaglioContatto.domicilioDigitale = email.idDettaglioContatto.domicilioDigitale;
              } else {
                if (!this.contatto.emailList) this.contatto.emailList = [];
                this.contatto.emailList.push(email);
              }
            });
          }
          this.spinnerAttivo = false;
        },
        error: (err: any) => {
          this.spinnerAttivo = false;
        },
      })
    );
  }

  isAnAziendaTipe(x) {
    return (
      x == TipoContatto.AZIENDA ||
      x == TipoContatto.PUBBLICA_AMMINISTRAZIONE_ESTERA ||
      x == TipoContatto.PUBBLICA_AMMINISTRAZIONE_ITALIANA ||
      x == TipoContatto.TERZO_SETTORE
    );
  }

  public filterListWithDettagliNonEliminati(list: any[], tipo: TipoDettaglio) {
    if (list && list.length > 0) {
      if (tipo === TipoDettaglio.EMAIL || tipo === TipoDettaglio.INDIRIZZO_FISICO || tipo === TipoDettaglio.TELEFONO) {
        list = list.filter((x) => x.idDettaglioContatto?.eliminato !== true);
      }
      if (tipo === TipoDettaglio.UTENTE_STRUTTURA) {
        // Qui controllo che esista idDettaglioContatto perché potrebbe non esistere ad esempio in caso di Pool
        list = list.filter((x) => x.idDettaglioContatto && x.idDettaglioContatto?.eliminato !== true);
      }
    }
    return list;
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
          if (+result.distance_lev <= +distance) {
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
    return contactSimilar;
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

  handleMerge(similarityContact: SimilarityContact) {
    if (this.contatto.categoria !== CategoriaContatto.ESTERNO || similarityContact.categoria !== CategoriaContatto.ESTERNO) {
      this.messageService.add({
        severity: "warn",
        summary: "A",
        detail: `Attenzione: non si può unire un contatto di tipo ${this.contatto.categoria} con uno di tipo ${similarityContact.categoria}.`,
      });
    } else if (this.contatto.id && similarityContact.id) {
      // console.log("Voglio mergiare", this.contatto.id);
      // console.log(this.contatto);
      // console.log("con il contatto", similarityContact.id);
      // console.log(similarityContact);

      this.customContactService.openMergeContattiPopup(); // prima apro così creo i componenti
      this.customContactService.manageOriginalContactToMerge(this.contatto.id, this.contatto.categoria);
      this.customContactService.manageSimilarContactToMerge(similarityContact.id, similarityContact.categoria);
      this.customContactService.manageContactSimilarities(similarityContact.similarities);
    }
  }

  showDialogMaximized(dialog: Dialog) {
    setTimeout(() => {
      dialog.maximize();
    }, 0);
  }

  public onEditing(): void {
    if (!this.changeFilterOnFilterBarAndLoadData && !this.navigating) {
      if (this.contatto.categoria == "GRUPPO")
        this.router.navigate(["group-editing", { id: this.contatto.id, categoria: this.contatto.categoria }], {
          relativeTo: this.route.parent,
          queryParams: {
            mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal",
            from: this.callerApp,
          },
        });
      else {
        this.router.navigate(["contact-editing", { id: this.contatto.id, categoria: this.contatto.categoria }], {
          relativeTo: this.route.parent,
          queryParams: {
            mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal",
            from: this.callerApp,
          },
        });
      }
    }
  }

  public removeZoneFromTime(date: string): string {
    return date.replace(/\[\w+\/\w+\]$/, "");
  }

  private fillContactWithSimilarityInformation() {
    this.contactSimilar.similarities.forEach((similarity) => {
      switch (similarity.type) {
        case "emailList":
          this.contatto.emailList.forEach((mail) => {
            if (mail.email === similarity.value) {
              mail["highlited"] = true;
            }
          });
          break;
        case "codiceFiscale":
          this.contatto["codiceFiscaleHighlited"] = true;
          break;
        case "cognomeAndNome":
          this.contatto["cognomeAndNomeHighlited"] = true;
          break;
        case "partitaIva":
          this.contatto["partitaIvaHighlited"] = true;
          break;
        case "ragioneSociale":
          this.contatto["ragioneSocialeHighlited"] = true;
          break;
      }
    });
  }

  public getNumeroUtentiPermesso(additionalData: any, contenutoRichiesto: string): string {
    let valToReturn = null;
    if (additionalData) {
      /* console.log("adddata", additionalData) */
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

  public loadLogs() {
    this.krintFilterOptions = {
      codiciOperazioni: null,
      idOggetto: this.contatto.id,
      tipoOggetto: null,
      idUtente: null,
      idOggettoContenitore: this.contatto.id,
      tipoOggettoContenitore: null,
      dataDa: null,
      dataA: null,
    } as KrintFilterOptions;
    this.showLogs = true;
  }

  ngOnDestroy() {
    this.subscriptions.forEach((subscription) => {
      subscription.unsubscribe();
    });
  }

  foundSimilarSortBy(prop: string) {
    if (this.foundSimilar) {
      return this.foundSimilar.sort((a, b) => (a[prop] > b[prop] ? 1 : a[prop] === b[prop] ? 0 : -1));
    } else {
      return this.foundSimilar;
    }
  }

  onDeleteContact(contattoDaEliminare: Contatto) {
    if (!this.changeFilterOnFilterBarAndLoadData && !this.navigating) {
      this.confirmationService.confirm({
        message: "Sei sicuro di voler eliminare il contatto?",
        header: "Conferma",
        icon: "pi pi-exclamation-triangle",
        key: "confirmation",
        accept: () => {
          this.contactListService.selectedContacts = [contattoDaEliminare];
          this.contactListService.deleteContacts();
        },
        reject: () => {},
      });
    }
  }

  onRestoreFromTrash(contact: Contatto) {
    if (!this.changeFilterOnFilterBarAndLoadData && !this.navigating) {
      const message: string = contact
        ? "Sei sicuro di voler ripristinare il contatto?"
        : "Sei sicuro di voler ripristinare i contatti selezionati?";
      this.confirmationService.confirm({
        message: message,
        header: "Conferma",
        icon: "pi pi-exclamation-triangle",
        key: "confirmation",
        accept: () => {
          this.contactListService.restoreContacts();
        },
        reject: () => {},
      });
    }
    // this.contactListService.restoreContacts();
  }
}
