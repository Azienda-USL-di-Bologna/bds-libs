import { Component, OnInit, OnDestroy } from "@angular/core";
import { ActivatedRoute, Params, Router } from "@angular/router";
import {
  Contatto,
  TipoContatto,
  Utente,
  Persona,
  ContattoService,
  ENTITIES_STRUCTURE,
  CategoriaContatto,
  SqlSimilarityResults,
  DettaglioContatto,
  TipoDettaglio,
  Email,
  Indirizzo,
  Telefono,
  ConfigurazioneService,
  ParametroAziende,
  Azienda,
  PermessoEntitaStoredProcedure,
  ProvenienzaContattoEnum,
} from "@bds/internauta-model";
import { UntypedFormGroup, UntypedFormBuilder, Validators, UntypedFormArray } from "@angular/forms";
import { MessageService } from "primeng/api";
import { UtenteUtilities, JwtLoginService } from "@bds/jwt-login";
import { Subscription, Observable, of, forkJoin } from "rxjs";
import { flatMap } from "rxjs/operators";
import { FiltersAndSorts, FilterDefinition, FILTER_TYPES } from "@bds/next-sdr";
import { CustomContactService, ProgressBarEvent } from "../services/custom-contact.service";
import { FoundValue, SimilarityContact, SelectionModes, Apps, SelectionOperation } from "../utils/app-constants";
import { PermessiContattoService } from "../services/permessi-contatto.service";
import { EntitiesLoaderService } from "../services/entities-loader.service";
import { ContactListService } from "../contacts-list-filters/contacts-list.service";
import { PermessiUtils } from "../utils/permessi-utils";

@Component({
  selector: "app-contact-editing",
  templateUrl: "./contact-editing.component.html",
  styleUrls: ["./contact-editing.component.scss"],
  standalone: false,
})
export class ContactEditingComponent implements OnInit, OnDestroy {
  private selectionModeActive: SelectionModes = SelectionModes.OFF;
  private callerApp: Apps = Apps.NONE;
  public provenienzaContattoEnum = ProvenienzaContattoEnum;

  public categoriaContattoEnum = CategoriaContatto; // Faccio queto per poter usare l'enum nel html
  public tipoContattoEnum = TipoContatto;
  public tipoDettaglioEnum = TipoDettaglio;

  public contatto: Contatto = new Contatto();
  private idContact: number;
  public contactForm: UntypedFormGroup;

  public elementsFound: any[] = [];
  public contactChosen: any;

  public contattiSelezionatiACuiDarePermesso: GenericEntityContainer[] = [];
  private permessiDaSpegnere: PermessoEntitaStoredProcedure[] = [];

  public editMode: boolean = false;
  public contactLoaded = false;
  public isLoading = false;

  public aziendaChecked: boolean = false;
  public aziendaLoaded: boolean = false;

  private subscriptions: Subscription[] = [];
  private utenteUtilities: UtenteUtilities;

  public foundSimilar: SimilarityContact[];
  public displaySimilarContactModal: boolean = false;
  public contactSimilarToLoad: SimilarityContact = null;
  public similaritiesAlreadyChecked: boolean = false;

  public dialogDisplayProtocontatto: boolean = false;
  public permessiUtils: PermessiUtils = new PermessiUtils();
  public tipologieAzienda: any = [
    { name: "Azienda Privata", value: TipoContatto.AZIENDA },
    { name: "Pubblica Amministrazione Italiana", value: TipoContatto.PUBBLICA_AMMINISTRAZIONE_ITALIANA },
    { name: "Pubblica Amministrazione Estera", value: TipoContatto.PUBBLICA_AMMINISTRAZIONE_ESTERA },
    { name: "Terzo Settore", value: TipoContatto.TERZO_SETTORE },
  ];

  public tipologiaSelezionata: any;

  // emailRegex = new RegExp(/^([\w])+([\w-_\.]+)+([\w])@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.)|(([\w-]+\.)+))([a-zA-Z]{2,4}|[0-9]{1,3})(\]?)$/);
  emailRegex = new RegExp(
    /^(([^&#!?'òùàèéì%+*§$£<>()\[\]\.,;:\s@\"]+(\.[^<>&#!?'òùàèéì%+*§$£()\[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()&#!?'%òùàèéì+*§$£[\]\.,;:'\s@\"]+\.)+[^<>&#!?%'òùàèéì+*§$£()[\]\.,;:'\s@\"]{2,})$/
  );
  private capRegex: string = "^[A-Za-z0-9]+$";
  private aziendeConContattiInseritiNonVannoDirettamenteInRubrica: ParametroAziende = null;

  constructor(
    private route: ActivatedRoute,
    private formBuilder: UntypedFormBuilder,
    private messageService: MessageService,
    private loginService: JwtLoginService,
    private contatctService: ContattoService,
    private customContactService: CustomContactService,
    private contactsListService: ContactListService,
    private router: Router,
    private configurazioneService: ConfigurazioneService,
    private permissionManagerService: PermessiContattoService,
    private entitiesLoaderService: EntitiesLoaderService
  ) {}

  ngOnInit() {
    this.subscriptions.push(
      this.loginService.loggedUser$.subscribe((u: UtenteUtilities) => {
        if (u) {
          this.utenteUtilities = u;
          // console.log("utenteUtilities: ", this.utenteUtilities);
        }
      })
    );
    this.route.params.subscribe((params: Params) => {
      // console.log(params);
      this.editMode = params.id != null;
      this.idContact = params.id;
      if (this.editMode) {
        this.loadContact(this.idContact);
      } else {
        this.contactFormInit();
      }
    });
    this.subscriptions.push(
      this.customContactService.selectionModeActive.subscribe((selectionModeActive: SelectionModes) => {
        // this.selectedContacs = selectedContacs;
        this.selectionModeActive = selectionModeActive;

        setTimeout(() => {
          if (
            this.customContactService._callerData &&
            this.customContactService._callerData.mail &&
            this.customContactService._callerData.operation === SelectionOperation.NEW_CONTACT
          ) {
            this.pushDefaultMailFormGroup(this.customContactService._callerData.mail);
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
      this.configurazioneService.getParametriAziende("protocontatti", ["rubrica"], null).subscribe((res) => {
        !!res.length
          ? (this.aziendeConContattiInseritiNonVannoDirettamenteInRubrica = res[0])
          : (this.aziendeConContattiInseritiNonVannoDirettamenteInRubrica = null);
        // console.log("configurazioneService protocontatti ", this.aziendeConContattiInseritiNonVannoDirettamenteInRubrica);
      })
    );
  }

  private contactFormInit() {
    this.foundSimilar = null;
    this.similaritiesAlreadyChecked = false;
    this.dialogDisplayProtocontatto = false;

    let descrizione = "";
    let isAzienda = false;
    let isRiservato = false;
    let isProtocontatto = false;
    let datiContatto = this.formBuilder.group({}, [Validators.required]);
    let titolo = "";
    let nome = "";
    let cognome = "";
    let codiceFiscale = "";
    let partitaIva = "";
    let ragioneSociale = "";
    let tipoAzienda = "";
    let mails = this.formBuilder.array([]);
    let telefoni = this.formBuilder.array([]);
    let indirizzi = this.formBuilder.array([]);

    if (this.editMode) {
      descrizione = this.contatto.descrizione;
      isAzienda = this.isAnAziendaTipe(this.contatto.tipo) ? true : false;
      isRiservato = this.contatto.riservato;
      isProtocontatto = this.contatto.protocontatto;
      partitaIva = this.contatto.partitaIva;
      if (isAzienda) {
        ragioneSociale = this.contatto.ragioneSociale;
        if (this.isAnAziendaTipe(this.contatto.tipo)) {
          tipoAzienda = this.contatto.tipo;
          this.tipologiaSelezionata = this.tipologieAzienda.filter((x) => x.value == this.contatto.tipo)[0];
        } else {
          this.tipologiaSelezionata = this.tipologieAzienda.filter((x) => x.value == TipoContatto.AZIENDA)[0];
          tipoAzienda = TipoContatto.AZIENDA;
        }
      } else {
        nome = this.contatto.nome;
        cognome = this.contatto.cognome;
        codiceFiscale = this.contatto.codiceFiscale;
        titolo = this.contatto.titolo;
      }
      if (this.contatto.emailList) {
        this.populateListaMailFormGroup(mails);
      }
      if (this.contatto.indirizziList) {
        this.populateListaIndirizziFormGroup(indirizzi);
      }
      if (this.contatto.telefonoList) {
        this.populateListaTelefoniFormGroup(telefoni);
      }
    }
    if (isAzienda) {
      datiContatto.addControl("tipoAzienda", this.formBuilder.control(tipoAzienda, Validators.minLength(1)));
      datiContatto.addControl(
        "ragioneSociale",
        this.formBuilder.control(ragioneSociale, Validators.minLength(6)) // "Nome + sigla tipo società": la sigla più breve è 's.s.' (4 caratteri), 1 carattere per lo spazio, almeno 1 carattere per il nome.
      );
      datiContatto.addControl("partitaIva", this.formBuilder.control(partitaIva, Validators.pattern(/^[0-9]{11}$/)));
    } else {
      datiContatto.addControl(
        "titolo",
        this.formBuilder.control(titolo, Validators.minLength(1), async (control) => {
          const isCompiled = !!control.value.trim();
          if (!isCompiled) return null;

          const hasNomeOrCognome =
            !!datiContatto.controls["nome"]?.value.trim().length || !!datiContatto.controls["cognome"]?.value.trim().length;
          return hasNomeOrCognome ? null : { requiresNomeCognome: true };
        })
      );
      datiContatto.addControl("nome", this.formBuilder.control(nome, Validators.minLength(1)));
      datiContatto.addControl("cognome", this.formBuilder.control(cognome, Validators.minLength(1)));
      datiContatto.addControl("codiceFiscale", this.formBuilder.control(codiceFiscale, Validators.pattern(/^[0-9a-zA-Z]{16}$/)));
      datiContatto.addControl("partitaIva", this.formBuilder.control(partitaIva, Validators.pattern(/^[0-9]{11}$/)));

      datiContatto.controls["nome"].valueChanges.subscribe(() => {
        datiContatto.controls["titolo"].updateValueAndValidity();
      });
      datiContatto.controls["cognome"].valueChanges.subscribe(() => {
        datiContatto.controls["titolo"].updateValueAndValidity();
      });
    }

    this.contactForm = this.formBuilder.group({
      descrizione: this.formBuilder.control(descrizione, Validators.minLength(2)),
      tipoContatto: this.formBuilder.control(isAzienda),
      riservato: this.formBuilder.control(isRiservato),
      protocontatto: this.formBuilder.control(isProtocontatto),
      datiContatto: datiContatto,
      mails: mails,
      indirizzi: indirizzi,
      telefoni: telefoni,
    });

    this.contactLoaded = true;
    this.subscriptions.push(
      this.contactForm.valueChanges.subscribe((e) => {
        if (e) {
          this.similaritiesAlreadyChecked = false;
        }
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

  hasAlmenoUnRecapitoValido() {
    return (
      (this.m.length > 0 && this.m.valid) || (this.ind.length > 0 && this.ind.valid) || (this.tel.length > 0 && this.tel.valid)
    );
  }

  isValidContactForm() {
    if (this.contactForm.get("tipoContatto").value) {
      //AZIENDA
      return this.hasAlmenoUnRecapitoValido();
    } else {
      //PERSONA
      return this.hasAlmenoUnRecapitoValido();
    }
  }

  // getters d'uso per facilitare l'accesso ai dati
  get tipoContatto() {
    return this.contactForm.get("tipoContatto");
  }

  get f() {
    return this.contactForm.controls;
  }

  get dc() {
    return this.contactForm.get("datiContatto") as UntypedFormGroup;
  }

  get m() {
    return this.contactForm.controls.mails as UntypedFormArray;
  }
  get ind() {
    return this.contactForm.controls.indirizzi as UntypedFormArray;
  }
  get tel() {
    return this.contactForm.controls.telefoni as UntypedFormArray;
  }

  public toggleContactType(event: any) {
    if (event.checked) {
      this.contatto.tipo = TipoContatto.AZIENDA;
      this.dc.removeControl("titolo");
      this.dc.removeControl("nome");
      this.dc.removeControl("cognome");
      this.dc.removeControl("codiceFiscale");
      let contattoRagioneSociale = "";
      let tipoAzienda = "";
      if (this.editMode) {
        contattoRagioneSociale = this.contatto.ragioneSociale;
        tipoAzienda = this.contatto.tipo;
        this.tipologiaSelezionata = this.tipologieAzienda.filter((x) => x.value == this.contatto.tipo);
      }
      this.dc.addControl("ragioneSociale", this.formBuilder.control(contattoRagioneSociale, Validators.minLength(6)));
      this.dc.addControl("tipoAzienda", this.formBuilder.control(tipoAzienda, Validators.minLength(1)));
      this.dc.get("partitaIva").setValidators(Validators.pattern(/^[0-9]{11}$/));
    } else {
      this.contatto.tipo = TipoContatto.PERSONA_FISICA;
      let contattoNome = "";
      let contattoCognome = "";
      let contattoCodiceFiscale = "";
      let contattoTitolo = "";
      this.dc.removeControl("ragioneSociale");
      this.dc.removeControl("tipoAzienda");
      if (this.editMode) {
        contattoTitolo = this.contatto.titolo;
        contattoNome = this.contatto.nome;
        contattoCognome = this.contatto.cognome;
        contattoCodiceFiscale = this.contatto.codiceFiscale;
      }
      this.dc.addControl(
        "titolo",
        this.formBuilder.control(contattoTitolo, Validators.minLength(1), async (control) => {
          const isCompiled = !!control.value.trim();
          if (!isCompiled) return null;

          const hasNomeOrCognome =
            !!this.dc.controls["nome"].value.trim().length || !!this.dc.controls["cognome"].value.trim().length;
          return hasNomeOrCognome ? null : { requiresNomeCognome: true };
        })
      );
      this.dc.addControl("nome", this.formBuilder.control(contattoNome, Validators.minLength(1)));
      this.dc.addControl("cognome", this.formBuilder.control(contattoCognome, Validators.minLength(1)));
      this.dc.addControl(
        "codiceFiscale",
        this.formBuilder.control(contattoCodiceFiscale, Validators.pattern(/^[0-9a-zA-Z]{16}$/))
      );
      this.dc.get("partitaIva").setValidators(Validators.pattern(/^[0-9]{11}$/));

      this.dc.controls["nome"].valueChanges.subscribe(() => {
        this.dc.controls["titolo"].updateValueAndValidity();
      });
      this.dc.controls["cognome"].valueChanges.subscribe(() => {
        this.dc.controls["titolo"].updateValueAndValidity();
      });
    }
    this.dc.get("partitaIva").updateValueAndValidity();
    this.contactForm.updateValueAndValidity();
  }

  private populateListaMailFormGroup(mails: UntypedFormArray) {
    let dettaglioContatto;
    this.contatto.emailList.forEach((i) => {
      dettaglioContatto = {
        id: i.idDettaglioContatto.id,
        eliminato: i.idDettaglioContatto.eliminato,
        version: i.idDettaglioContatto.version,
      };
      mails.push(
        this.formBuilder.group(
          {
            email: [i.email, [Validators.required, Validators.pattern(this.emailRegex)]],
            pec: [i.pec, null],
            principale: [i.principale, null],
            provenienza: "baborg",
            id: i.id,
            version: i.version,
            idDettaglioContatto: dettaglioContatto,
          },
          { validators: [Validators.required] }
        )
      );
    });
    mails.updateValueAndValidity();
  }

  private populateListaIndirizziFormGroup(indirizzi: UntypedFormArray) {
    let dettaglioContatto;
    this.contatto.indirizziList.forEach((i) => {
      dettaglioContatto = {
        id: i.idDettaglioContatto.id,
        eliminato: i.idDettaglioContatto.eliminato,
        version: i.idDettaglioContatto.version,
      };
      indirizzi.push(
        this.formBuilder.group({
          via: [i.via, Validators.required],
          civico: [i.civico, [Validators.required]], //^[a-zA-Z0-9]{10}$
          cap: [i.cap, [Validators.pattern(this.capRegex), Validators.minLength(5), Validators.maxLength(10)]],
          comune: [i.comune, Validators.required],
          provincia: [i.provincia, Validators.required],
          nazione: [i.nazione],
          principale: [i.principale, null],
          provenienza: "baborg",
          id: i.id,
          version: i.version,
          idDettaglioContatto: dettaglioContatto,
        })
      );
    });
  }

  private populateListaTelefoniFormGroup(telefoni: UntypedFormArray) {
    let dettaglioContatto;
    this.contatto.telefonoList.forEach((t) => {
      dettaglioContatto = {
        id: t.idDettaglioContatto.id,
        eliminato: t.idDettaglioContatto.eliminato,
        version: t.idDettaglioContatto.version,
      };
      telefoni.push(
        this.formBuilder.group(
          {
            numero: [
              t.numero,
              [Validators.required, Validators.pattern(/^(\+?\d{1,}(\s?|\-?)\d*(\s?|\-?)\(?\d{2,}\)?(\s?|\-?)\d{3,}\s?\d{3,})$/)],
            ],
            fax: [t.fax, null],
            principale: [t.principale, null],
            provenienza: "baborg",
            id: t.id,
            version: t.version,
            idDettaglioContatto: dettaglioContatto,
          },
          Validators.required
        )
      );
    });
  }

  public pushDefaultMailFormGroup(email = "") {
    this.m.insert(
      0,
      this.formBuilder.group(
        {
          email: this.formBuilder.control(email, [Validators.pattern(this.emailRegex), Validators.required]),
          pec: this.formBuilder.control(false, null),
          principale: this.formBuilder.control(this.checkMezzoPrincipaleExists(), null),
          provenienza: "baborg",
        },
        Validators.required
      )
    );
    this.m.updateValueAndValidity();
  }

  public pushDefaultIndFormGroup() {
    //guarda qui

    this.ind.insert(
      0,
      this.formBuilder.group({
        via: this.formBuilder.control("", Validators.required),
        civico: this.formBuilder.control("", [Validators.required]),
        cap: this.formBuilder.control("", [Validators.pattern(this.capRegex), Validators.minLength(5), Validators.maxLength(10)]),
        comune: this.formBuilder.control("", Validators.required),
        provincia: this.formBuilder.control("", Validators.required),
        nazione: this.formBuilder.control(""),
        principale: this.formBuilder.control(this.checkMezzoPrincipaleExists(), null),
        provenienza: "baborg",
      })
    );
  }

  public pushDefaultTelFormGroup(): any {
    this.tel.insert(
      0,
      this.formBuilder.group(
        {
          numero: this.formBuilder.control("", [
            Validators.required,
            Validators.pattern(/^(\+?\d{1,}(\s?|\-?)\d*(\s?|\-?)\(?\d{2,}\)?(\s?|\-?)\d{3,}\s?\d{3,})$/),
          ]),
          fax: this.formBuilder.control(false, null),
          principale: this.formBuilder.control(this.checkMezzoPrincipaleExists(), null),
          provenienza: "baborg",
        },
        Validators.required
      )
    );
  }

  private loadContact(id: number): void {
    this.contactLoaded = false;
    this.customContactService.manageProgressBar({ enable: true, caller: "LOADING_CONTACT_EDITING" } as ProgressBarEvent);
    const projection = ENTITIES_STRUCTURE.rubrica.contatto.customProjections.CustomContattoEsternoDetail;
    const filtersAndSorts: FiltersAndSorts = new FiltersAndSorts();

    filtersAndSorts.addFilter(new FilterDefinition("id", FILTER_TYPES.not_string.equals, id));

    filtersAndSorts.addFilter(new FilterDefinition("eliminato", FILTER_TYPES.not_string.equals, false));
    filtersAndSorts.addFilter(new FilterDefinition("modificabile", FILTER_TYPES.not_string.equals, true));
    this.contatctService.getData(projection, filtersAndSorts, null, null).subscribe(
      (res) => {
        this.customContactService.manageProgressBar({ enable: false, caller: "LOADING_CONTACT_EDITING" } as ProgressBarEvent);
        console.log("%c get contatto and load it!! ", "background-color:red", res);
        this.contatto = res.results[0];
        this.contactFormInit();
      },
      (err) => {
        this.customContactService.manageProgressBar({ enable: false, caller: "LOADING_CONTACT_EDITING" } as ProgressBarEvent);
        this.messageService.add({
          severity: "error",
          summary: "Errore",
          detail: "Errore durante il caricamento dei dati. Contattare Babelcare",
        });
      }
    );
  }

  private loadContactObservable(id: number): Observable<Contatto> {
    const projection = ENTITIES_STRUCTURE.rubrica.contatto.customProjections.CustomContattoEsternoDetail;
    const filtersAndSorts: FiltersAndSorts = new FiltersAndSorts();

    filtersAndSorts.addFilter(new FilterDefinition("id", FILTER_TYPES.not_string.equals, id));

    filtersAndSorts.addFilter(new FilterDefinition("eliminato", FILTER_TYPES.not_string.equals, false));
    filtersAndSorts.addFilter(new FilterDefinition("modificabile", FILTER_TYPES.not_string.equals, true));
    return this.contatctService.getData(projection, filtersAndSorts, null, null);
  }

  /* private buildEmptyContactForeign(): Contatto {
		const c = new Contatto();	
		this.fillContactWithInitialFields(c);
		return c;
	} */

  /* 
	NON FUNZIONA MA NON SO PERCHE? FILTRA VIA I GIUSTI E LASCIA I SBAGLIATI.. boh.. faccio tutto sull'html
	public filterListWithDettagliNonEliminati(list: any[], tipo: TipoDettaglio) {
		if (list && list.length > 0) {		
			if (tipo === TipoDettaglio.EMAIL || tipo === TipoDettaglio.INDIRIZZO_FISICO || tipo === TipoDettaglio.TELEFONO) {
				//console.log("list",list);
				return list.filter(x => {
					if ("ciccio.pasticcio.bug@babelbug.trioterol" === x.value.idDettaglioContatto.descrizione)
						console.log("aaaa",x);
					console.log("b",x.value.email, x.value.idDettaglioContatto.eliminato);
					console.log("return", x.value.idDettaglioContatto == null || x.value.idDettaglioContatto.eliminato != true);
					return (x.value.idDettaglioContatto == null || x.value.idDettaglioContatto.eliminato != true)});
			}
		}
	} */

  private fillContactWithInitialFields(c: Contatto): void {
    c.categoria = this.categoriaContattoEnum.ESTERNO;
    c.idUtenteCreazione = { id: this.utenteUtilities.getUtente().id } as Utente;
    c.idPersonaCreazione = {
      id: this.utenteUtilities.getUtente().idPersona.id,
    } as Persona;
    c.provenienza = "baborg";
    c.modificabile = true;
    c.daVerificare = this.checkIfContactNeedsValidation(
      this.aziendeConContattiInseritiNonVannoDirettamenteInRubrica,
      this.utenteUtilities
    );
    c.eliminato = false;
    c.protocontatto = false;
    c.idAziende = this.utenteUtilities.getUtente().aziendeAttive.map((azienda) => azienda.id);
    // c.idAziende = this.utenteUtilities.getUtente().aziende.map(azienda => azienda.id);
    c.emailList = [];
    c.indirizziList = [];
    //c.gruppiDelContattoList = [];
    c.telefonoList = [];
  }

  public annullaModifiche() {
    // check if editMode first if not
    this.contactForm.markAsUntouched();
    if (this.editMode) {
      this.router.navigate(["../", "detail", { id: this.contatto.id, categoria: this.contatto.categoria }], {
        relativeTo: this.route,
        queryParams: {
          mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal",
          from: this.callerApp,
        },
      });
    } else {
      this.router.navigate(["../"], {
        relativeTo: this.route,
        queryParams: {
          mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal",
          from: this.callerApp,
        },
      });
    }
  }

  heuristicDescriptionCompilation(newContact: Contatto) {
    let returningDescription: string = null;

    if (newContact.tipo === this.tipoContattoEnum.AZIENDA) {
      returningDescription = newContact.ragioneSociale ? newContact.ragioneSociale : newContact.partitaIva;
    } else {
      returningDescription = newContact.nome ? newContact.nome + " " + newContact.cognome : newContact.cognome;
      returningDescription = newContact.cognome ? newContact.cognome + " " + newContact.nome : newContact.nome;
    }
    if (!returningDescription || returningDescription === "") {
      if (newContact.emailList && newContact.emailList.length > 0) {
        let mail: Email = newContact.emailList[0];
        returningDescription = mail.email;
      } else if (newContact.indirizziList && newContact.indirizziList.length > 0) {
        let indirizzo: Indirizzo = newContact.indirizziList[0];
        returningDescription = indirizzo.descrizione ? indirizzo.descrizione : indirizzo.idDettaglioContatto.descrizione;
      } else if (newContact.telefonoList && newContact.telefonoList.length > 0) {
        let telefono: Telefono = newContact.telefonoList[0];
        returningDescription = telefono.descrizione ? telefono.descrizione : telefono.numero;
      }
    }
    return returningDescription;
  }

  public onSaveProtocontatto() {
    this.onSave(true);
  }

  public onSaveDescrizione(params: number) {
    // 0 = rigenera
    // <0 = keep
    // >0 = ask
    this.onSave(null, params);
  }

  public onSave(saveProtocontatto?: boolean, saveDescrizione: number = 1) {
    // console.log("in onSave,this.contatto: ", this.contatto);
    // console.log(" onSave form: ", this.contactForm);
    this.isLoading = true;
    let rendiContatto = this.contactForm.value.protocontatto;

    if (rendiContatto === true && !saveProtocontatto && this.contatto.protocontatto === true) {
      this.dialogDisplayProtocontatto = true;
    } else {
      this.customContactService.manageProgressBar({ enable: true, caller: "SAVE_CONTACT" } as ProgressBarEvent);
      this.contactForm.markAsUntouched(); // serve per poter passare la guardia
      const newContact = this.createNewContactFromForm();

      if (!newContact.descrizione || newContact.descrizione.trim() === "")
        newContact.descrizione = this.heuristicDescriptionCompilation(newContact);
      // Nota: questa qua sotto viene lanciata a ogni salvataggio: prima si faceva solo quando !this.similaritiesAlreadyChecked
      // console.log("Cerco i simili e salvo");
      this.updateContact(newContact);
    }
  }

  public onTipologiaAziendaChange(event) {
    this.contatto.tipo = event.value.value;
  }

  private createNewContactFromForm(): Contatto {
    const newContact = new Contatto();
    this.fillContactWithInitialFields(newContact);
    newContact.id = this.contatto ? this.contatto.id : null;
    newContact.descrizione = this.contactForm.value.descrizione;
    newContact.tipo = this.contactForm.value.tipoContatto ? this.contatto.tipo : this.tipoContattoEnum.PERSONA_FISICA;
    newContact.riservato = this.contactForm.value.riservato;

    // fattto bzxczxmcnb, il rendiContatto (non protocontatto), quindi
    newContact.protocontatto = this.contactForm.value.protocontatto ? false : this.contatto ? this.contatto.protocontatto : false;

    newContact.partitaIva = this.contactForm.value.datiContatto.partitaIva;
    if (this.contactForm.value.tipoContatto) {
      newContact.ragioneSociale = this.contactForm.value.datiContatto.ragioneSociale;
      newContact.nome = "";
      newContact.cognome = "";
      newContact.codiceFiscale = "";
    } else {
      newContact.titolo = this.contactForm.value.datiContatto.titolo;
      newContact.nome = this.contactForm.value.datiContatto.nome;
      newContact.cognome = this.contactForm.value.datiContatto.cognome;
      newContact.codiceFiscale = this.contactForm.value.datiContatto.codiceFiscale;
      newContact.ragioneSociale = "";
    }
    if (this.contactForm.value.mails.length > 0) {
      newContact.emailList = this.contactForm.value.mails;
    }
    if (this.contactForm.value.indirizzi.length > 0) {
      newContact.indirizziList = this.contactForm.value.indirizzi;
    }
    if (this.contactForm.value.telefoni.length > 0) {
      newContact.telefonoList = this.contactForm.value.telefoni;
    }
    newContact.emailList.forEach((e) => {
      if (e.idDettaglioContatto && newContact.id) {
        e.idDettaglioContatto.descrizione = e.email;
        e.idDettaglioContatto.principale = e.principale;
        e.idDettaglioContatto.idContatto = { id: newContact.id } as Contatto;
      } else {
        e.idDettaglioContatto = {
          descrizione: e.email,
          principale: e.principale,
          eliminato: false,
          tipo: TipoDettaglio.EMAIL,
        } as DettaglioContatto;
      }
    });

    newContact.indirizziList.forEach((e) => {
      if (e.idDettaglioContatto && newContact.id) {
        e.idDettaglioContatto.descrizione =
          e.via + " " + e.civico + ", " + e.cap + " " + e.comune + " (" + e.provincia + ") " + e.nazione;
        e.idDettaglioContatto.principale = e.principale;
        e.idDettaglioContatto.idContatto = { id: newContact.id } as Contatto;
      } else {
        e.idDettaglioContatto = {
          descrizione: e.via + " " + e.civico + ", " + e.cap + " " + e.comune + " (" + e.provincia + ") " + e.nazione,
          principale: e.principale,
          eliminato: false,
          tipo: TipoDettaglio.INDIRIZZO_FISICO,
        } as DettaglioContatto;
      }
    });

    newContact.telefonoList.forEach((e) => {
      if (e.idDettaglioContatto && newContact.id) {
        e.idDettaglioContatto.descrizione = e.numero;
        e.idDettaglioContatto.principale = e.principale;
        e.idDettaglioContatto.idContatto = { id: newContact.id } as Contatto;
      } else {
        e.idDettaglioContatto = {
          descrizione: e.numero,
          principale: e.principale,
          eliminato: false,
          tipo: TipoDettaglio.TELEFONO,
        } as DettaglioContatto;
      }
    });

    // fattto bzxczxmcnb, il rendiContatto (non protocontatto), quindi
    newContact.protocontatto = this.contactForm.value.protocontatto ? false : this.contatto ? this.contatto.protocontatto : false;
    // }

    return newContact;
  }

  salvaEntitaNuovoContatto() {
    return new Promise((res) => {
      // to do: salvare il contatto come entita
      // tornare res
      res("NUOVA ENTITA");
    });
  }

  /**
   *
   * @param newContact
   * @param edit
   */
  public updateContact(newContact: Contatto, edit?: boolean) {
    const editMode = edit || this.editMode;
    var successMessages = "Contatto salvato con successo. \r\n";
    if (this.foundSimilar && this.foundSimilar.length > 0) {
      if (this.foundSimilar.length === 1) {
        successMessages += "E' stato trovato " + this.foundSimilar.length + " contatto simile da verificare";
      } else {
        successMessages += "Sono stati trovati " + this.foundSimilar.length + " contatti simili da verificare";
      }
    }
    this.customContactService.manageProgressBar({ enable: true, caller: "SAVE_CONTACT" } as ProgressBarEvent);
    if (!editMode) {
      this.contatctService
        .postHttpCall(newContact)
        .pipe(
          flatMap((res: Contatto) => {
            return forkJoin(of(res), this.loadContactObservable(res.id));
          })
        )
        .subscribe(
          (res) => {
            this.contatto = res[1]["results"][0];
            this.managePermessiAndSave(res[1]["results"][0] as Contatto);
            this.messageService.add({
              severity: "info",
              summary: "Successo",
              detail: successMessages,
            });
            // console.log("salvato con successo res:", res);
            this.isLoading = false;
            this.customContactService.manageProgressBar({ enable: false, caller: "SAVE_CONTACT" } as ProgressBarEvent);
            this.router.navigate(["../", "detail", { id: res[0].id, categoria: res[0].categoria }], {
              relativeTo: this.route,
              queryParams: { mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal" },
            });
          },
          (err) => {
            this.isLoading = false;
            this.customContactService.manageProgressBar({ enable: false, caller: "SAVE_CONTACT" } as ProgressBarEvent);
            this.messageService.add({
              severity: "error",
              summary: "Errore",
              detail: "Errore durante il salvataggio. Contattare Babelcare",
            });
          }
        );
    } else if (editMode) {
      // newContact.protocontatto = !this.contactForm.value.protocontatto;
      newContact.version = this.contatto.version;
      this.contatctService.patchHttpCall(newContact, this.contatto.id).subscribe(
        (res: Contatto) => {
          // console.log("%c res Contatto, editMode=true: ", "background:red;", res);
          this.managePermessiAndSave(res);
          this.messageService.add({
            severity: "info",
            summary: "Successo",
            detail: successMessages,
          });
          // console.log("salvato con successo res:", res);
          const MITTENTE = this.customContactService._callerData?.selectedContactsLists.MITTENTE[0];
          if (MITTENTE && MITTENTE.contact.id == this.contatto.id) {
            const newAddress = this.getDettaglioOfThisContactFromDettaglio(MITTENTE.address, newContact);
            if (newAddress) {
              this.customContactService._callerData.selectedContactsLists.MITTENTE[0].address.descrizione =
                newAddress.descrizione;
              if (
                this.contactsListService.selectedContacts[0].dettaglioContattoList &&
                this.contactsListService.selectedContacts[0].dettaglioContattoList[0].id == newAddress.id
              ) {
                this.contactsListService.selectedContacts[0].dettaglioContattoList[0].descrizione = newAddress.descrizione;
              }
              if (
                this.contactsListService.contacts.find(
                  (contact) =>
                    contact.id === MITTENTE.contact.id &&
                    contact.dettaglioContattoList &&
                    contact["principale"] &&
                    contact["principale"].id == newAddress.id
                )
              ) {
                this.contactsListService.contacts.find(
                  (contact) =>
                    contact.id === MITTENTE.contact.id &&
                    contact.dettaglioContattoList &&
                    contact["principale"] &&
                    contact["principale"].id == newAddress.id
                )["principale"].descrizione = newAddress.descrizione;
              }
            }
            if (newContact.descrizione != MITTENTE.contact.descrizione) {
              this.customContactService._callerData.selectedContactsLists.MITTENTE.find(
                (contact) => contact.contact.id === MITTENTE.contact.id
              ).contact.descrizione = newContact.descrizione;
            }
          }
          if (this.contatto.emailList && newContact.emailList) {
            const emailPrincipaleContatto = this.contatto.emailList.find((email) => email.principale == true);
            const emailPrincipaleNewContact = newContact.emailList.find((email) => email.principale == true);
            if (
              emailPrincipaleContatto &&
              emailPrincipaleNewContact &&
              emailPrincipaleContatto.descrizione === emailPrincipaleNewContact.descrizione
            ) {
              const newAddress = this.getDettaglioOfThisContactFromDettaglio(
                emailPrincipaleContatto.idDettaglioContatto,
                newContact
              );
              if (
                MITTENTE &&
                this.contactsListService.contacts.find(
                  (contact) =>
                    contact.id === MITTENTE.contact.id &&
                    contact.dettaglioContattoList &&
                    contact["principale"] &&
                    contact["principale"].id == newAddress.id
                )
              ) {
                this.contactsListService.contacts.find(
                  (contact) =>
                    contact.id === MITTENTE.contact.id &&
                    contact.dettaglioContattoList &&
                    contact["principale"] &&
                    contact["principale"].id == newAddress.id
                )["principale"].descrizione = newAddress.descrizione;
              }
            }
          }

          if (this.contatto.descrizione !== newContact.descrizione) {
            const conattoNonSoCosaSia = this.contactsListService.contacts.find(
              (contact) => contact.id === newContact.id && contact["principale"]
            );
            if (conattoNonSoCosaSia) {
              conattoNonSoCosaSia.descrizione = newContact.descrizione;
            }
          }
          this.customContactService.manageProgressBar({ enable: false, caller: "SAVE_CONTACT" } as ProgressBarEvent);
          this.router.navigate(["../", "detail", { id: res.id, categoria: res.categoria }], {
            relativeTo: this.route,
            queryParams: { mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal" },
          });
        },
        (err) => {
          this.customContactService.manageProgressBar({ enable: false, caller: "SAVE_CONTACT" } as ProgressBarEvent);
          this.messageService.add({
            severity: "error",
            summary: "Errore",
            detail: "Errore durante il salvataggio. Contattare Babelcare",
          });
        }
      );
    }
  }

  private getDettaglioOfThisContactFromDettaglio(dettaglio: DettaglioContatto, contatto: Contatto): DettaglioContatto {
    let res = null;
    switch (dettaglio.tipo) {
      case "EMAIL":
        contatto.emailList.forEach((mail) => {
          if (dettaglio.id == mail.idDettaglioContatto.id) {
            res = mail.idDettaglioContatto;
          }
        });
        break;
      case "INDIRIZZO_FISICO":
        contatto.indirizziList.forEach((Indirizzo) => {
          if (dettaglio.id == Indirizzo.fk_idDettaglioContatto.id) {
            res = Indirizzo.idDettaglioContatto;
          }
        });
        break;
      case "TELEFONO":
        contatto.telefonoList.forEach((Telefono) => {
          if (dettaglio.id == Telefono.fk_idDettaglioContatto.id) {
            res = Telefono.idDettaglioContatto;
          }
        });
        break;
    }
    return res;
  }

  /**
   * Controlla se esiste almeno un mezzo
   * Chiamata all'eliminazione di ogni mezzo
   * @param index
   * @param oggetto
   */
  public checkAtLeastOneMezzoExists(index: number, oggetto: string) {
    let mezzoExists: boolean = false;
    if (this.m.length > 0 || this.ind.length > 0 || this.tel.length > 0) {
      this.m.controls.forEach((formGroup, i) => {
        if ((i != index && oggetto === "mail") || oggetto !== "mail") {
          mezzoExists = true;
        }
      });
      this.ind.controls.forEach((formGroup, i) => {
        if ((i != index && oggetto === "indirizzo") || oggetto !== "indirizzo") {
          mezzoExists = true;
        }
      });
      this.tel.controls.forEach((formGroup, i) => {
        if ((i != index && oggetto === "telefono") || oggetto !== "telefono") {
          mezzoExists = true;
        }
      });
    }
    return mezzoExists;
  }

  /**
   *
   * @param index
   * @param oggetto
   */
  public cancelFromList(index: number, oggetto: string) {
    if (this.checkAtLeastOneMezzoExists(index, oggetto)) {
      if (oggetto === "mail") {
        this.m.removeAt(index);
      } else if (oggetto === "indirizzo") {
        this.ind.removeAt(index);
      } else if (oggetto === "telefono") {
        this.tel.removeAt(index);
      }
    }
    if (this.checkMezzoPrincipaleExists()) {
      this.flagAtLeastOnePrincipale();
    }
  }

  public removeZoneFromTime(date: string): string {
    return date.replace(/\[\w+\/\w+\]$/, "");
  }

  /**
   *
   * @param foundSimilar
   * @param distance
   */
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

  public onSimilarContactClick(contact: SimilarityContact) {
    this.displaySimilarContactModal = true;
    // console.log("inside on similar contact click: ", contact);
    this.contactSimilarToLoad = contact;
    //  check if the form was modified after the view similar contact
  }

  public onAcceptSimilarContact(contact: SimilarityContact) {
    this.displaySimilarContactModal = true;
    this.router.navigate(["../", "detail", { id: contact.id, categoria: contact.categoria }], {
      relativeTo: this.route,
    });
    const aziendeUtente = this.utenteUtilities.getUtente().aziende.map((azienda) => azienda.id);
    const aziendeContattoSimile = contact.contattoCaricato.idAziende;

    if (!aziendeUtente.every((elem) => aziendeContattoSimile.indexOf(elem) > -1)) {
      aziendeUtente.forEach((element) => {
        if (aziendeContattoSimile.indexOf(element) === -1) {
          aziendeContattoSimile.push(element);
        }
      });
      this.updateContact(contact.contattoCaricato, true);
    }
  }

  public onCancelSimilarContact() {
    this.displaySimilarContactModal = false;
  }

  ngOnDestroy() {
    this.subscriptions.forEach((subscription) => {
      subscription.unsubscribe();
    });
    this.subscriptions = [];
  }

  /**
   * Controlla se esiste un mezzo spuntato come principale.
   * Chiamata nei 3 onPush al posto del valore booleano del principale
   */
  private checkMezzoPrincipaleExists() {
    let principaleExists: boolean = false;
    if (this.m.length > 0 || this.ind.length > 0 || this.tel.length > 0) {
      this.m.controls.forEach((formGroup) => {
        if (formGroup.get("principale").value) {
          principaleExists = true;
        }
      });
      this.ind.controls.forEach((formGroup) => {
        if (formGroup.get("principale").value) {
          principaleExists = true;
        }
      });
      this.tel.controls.forEach((formGroup) => {
        if (formGroup.get("principale").value) {
          principaleExists = true;
        }
      });
      if (principaleExists) {
        return false;
      }
    }
    return true;
  }

  /**
   * Flegga il primo mezzo che trova come principale.
   * Chiamata dopo aver eliminate un qualsiasi mezzo.
   */
  private flagAtLeastOnePrincipale() {
    if (this.m.length > 0) {
      this.m.controls.some((formControl) => {
        formControl.get("principale").patchValue(true);
        return true;
      });
    } else if (this.ind.length > 0) {
      this.ind.controls.some((formControl) => {
        formControl.get("principale").patchValue(true);
        return true;
      });
    } else if (this.tel.length > 0) {
      this.tel.controls.some((formControl) => {
        formControl.get("principale").patchValue(true);
        return true;
      });
    }
  }

  /**
   * Questa funzione si occupa di mantenere solo un principale tra i vari indirizzi, mail e telefoni del contatto
   * @param formArrayName
   * @param index
   */
  public onCheckOnlyOne(formArrayName: string, index: number) {
    if (this.m.length > 0) {
      this.m.controls.forEach((formGroup) => {
        formGroup.get("principale").patchValue(false);
      });
    }
    if (this.ind.length > 0) {
      this.ind.controls.forEach((formGroup) => {
        formGroup.get("principale").patchValue(false);
      });
    }
    if (this.tel.length > 0) {
      this.tel.controls.forEach((formGroup) => {
        formGroup.get("principale").patchValue(false);
      });
    }
    (this.contactForm.controls[formArrayName] as UntypedFormArray).controls[index].get("principale").patchValue(true);
  }

  /**
   *
   * @param parametroAziendeProtocontatti
   * @param utenteUtilities
   */
  checkIfContactNeedsValidation(parametroAziendeProtocontatti: ParametroAziende, utenteUtilities: UtenteUtilities): boolean {
    return parametroAziendeProtocontatti.idAziende.some((idAzienda: number) => {
      return utenteUtilities.getUtente().aziendeAttive.some((azienda: Azienda) => azienda.id === idAzienda);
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

  // faccio la lookup prima su persone poi su strutture
  loadPersoneAndStrutture(query: string) {
    let array = [];
    return new Promise((res) => {
      this.entitiesLoaderService.personeLookUp(query, this.utenteUtilities.getUtente().aziendeAttive).then(
        (personeResult: any) => {
          array = personeResult.results;
          array.forEach((persona) => {
            /* persona['descrizioneCustom'] = persona.descrizione + " [" + persona.codiceFiscale + "]";
					persona['categoria'] = this.categoriaContattoEnum.PERSONA; */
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
            persona["descrizioneCustom"] = `${persona.descrizione} [${aziendeString} ]`;
            persona["categoria"] = this.categoriaContattoEnum.PERSONA;
          });

          //console.log("personeResult", personeResult);
          this.entitiesLoaderService.struttureLookUp(query, this.utenteUtilities.getUtente().aziendeAttive).then(
            (resStrutture: any) => {
              //console.log("resStrutture", resStrutture);
              resStrutture.results.forEach((struttura) => {
                struttura["descrizioneCustom"] =
                  struttura.nome + " [ " + struttura.idAzienda.nome + (struttura.codice ? " - " + struttura.codice : "") + " ]";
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
   *
   * @param selectedContact
   */
  public onSelectContattoScelto(selectedContact: any) {
    // console.log('%c Permissions ', 'background-color:blue;', this.contatto.permessiContatto);
    let isPermessoPresent: boolean = false;
    let isPermessoAdded = false;
    if (!!this.contatto.permessiContatto && this.contatto.permessiContatto.length > 0) {
      isPermessoPresent = this.contatto.permessiContatto.some((permessoEntita: PermessoEntitaStoredProcedure) => {
        return permessoEntita.soggetto.id_provenienza === selectedContact.entita.idProvenienza;
      });
    }
    if (!!this.contattiSelezionatiACuiDarePermesso && this.contattiSelezionatiACuiDarePermesso.length > 0) {
      isPermessoAdded = this.contattiSelezionatiACuiDarePermesso.some(
        (added) => added.descrizioneCustom === selectedContact.descrizioneCustom
      );
    }
    // console.log({isPermessoAdded, isPermessoPresent});
    if (!isPermessoAdded && !isPermessoPresent) {
      selectedContact.propagaSoggetto = false;
      this.contattiSelezionatiACuiDarePermesso.push(selectedContact);
    } else {
      this.messageService.add({
        severity: "warn",
        summary: "Attenzione",
        detail: "Il contatto è già stato selezionato.",
      });
    }
    // console.log('%c addendoum ', 'background-color:green;', addendoum.entita);
    requestAnimationFrame(() => (this.contactChosen = null));
  }

  togliDaPermessiDaAggiungere(addendum: any) {
    this.contattiSelezionatiACuiDarePermesso = this.permessiUtils.togliDaPermessiDaAggiungere(
      addendum,
      this.contattiSelezionatiACuiDarePermesso
    );

    // console.log("togliDaPermessiDaAggiungere", addendum);
    // const index = this.contattiSelezionatiACuiDarePermesso.indexOf(addendum, 0);
    // if (index > -1) {
    // 	this.contattiSelezionatiACuiDarePermesso.splice(index, 1);
    // }
    // console.log("e ora...", this.addendaPermissions);
  }

  public togliDaPermessiPresenti(permesso: PermessoEntitaStoredProcedure, index: number) {
    console.log("Sono in contact");
    this.permessiDaSpegnere = this.permessiUtils.togliDaPermessiPresenti(permesso, index, this.permessiDaSpegnere, this.contatto);
    // if (!this.permessiDaSpegnere.some((permessoEntita: PermessoEntitaStoredProcedure) => permessoEntita.soggetto.id_provenienza === permesso.soggetto.id_provenienza)) {
    //	const permessoEliminato = this.contatto.permessiContatto.splice(index, 1);
    //	this.permessiDaSpegnere.push(permessoEliminato[0]);
    // }
    // console.log('%c permessoEliminato ', 'background-color:yellow', permessoEliminato);
    // console.log('%c permessiDaEliminare ', 'background-color:blue', this.permessiDaEliminare);
  }

  private managePermessiAndSave(contact: Contatto) {
    this.permessiUtils.managePermessiAndSave(
      contact,
      this.permessiDaSpegnere,
      this.contattiSelezionatiACuiDarePermesso,
      this.contatto,
      this.permissionManagerService,
      this.messageService
    );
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

  private isEmptyIndirizzo(formGroup: any) {
    if (
      formGroup.get("civico").errors.required &&
      formGroup.get("comune").errors.required &&
      formGroup.get("nazione").errors.required &&
      formGroup.get("provincia").errors.required &&
      formGroup.get("via").errors.required
    ) {
      return true;
    }
    return false;
  }

  public deleteMezzoIfItIsEmptyOnAccordionColse(mezzo: string, status: boolean) {
    console.log(mezzo, status);
    if (status) {
      switch (mezzo) {
        case "mail":
          this.m.controls.forEach((formGroup, i) => {
            if (formGroup.get("email").errors.required) {
              this.m.removeAt(i);
            }
          });
          break;
        case "ind":
          this.ind.controls.forEach((formGroup, i) => {
            if (this.isEmptyIndirizzo(formGroup)) {
              this.ind.removeAt(i);
            }
          });
          break;
        case "tel":
          this.tel.controls.forEach((formGroup, i) => {
            if (formGroup.get("numero").errors.required) {
              this.tel.removeAt(i);
            }
          });
          break;
      }
    }
  }

  public inputValidator(event: any, index: number): void {
    ((this.contactForm.controls.mails as UntypedFormArray).controls[index] as UntypedFormGroup).controls.email.setValue(
      event.target.value.trim()
    );
  }
}

class GenericEntityContainer {
  descrizione: string;
  categoria: string;
  //element: any;
  idEntita: number;
  descrizioneCustom: string;
  propagaSoggetto: boolean;
}
