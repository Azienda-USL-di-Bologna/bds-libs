import { OnInit, Component, OnDestroy } from "@angular/core";
import { UntypedFormGroup, UntypedFormBuilder, UntypedFormArray, Validators } from "@angular/forms";
import { Subscription } from "rxjs";
import { UtenteUtilities, JwtLoginService } from "@bds/jwt-login";
import { ActivatedRoute, Router, Params } from "@angular/router";
import { MessageService } from "primeng/api";
import { FiltersAndSorts, FilterDefinition, FILTER_TYPES, SortDefinition, SORT_MODES } from "@bds/next-sdr";
import {
  Contatto,
  GruppiContatti,
  TipoContatto,
  Utente,
  Persona,
  ContattoService,
  ENTITIES_STRUCTURE,
  CategoriaContatto,
  DettaglioContattoService,
  PermessoEntitaStoredProcedure,
} from "@bds/internauta-model";
import { ProgressBarEvent, CustomContactService } from "../services/custom-contact.service";
import { DettaglioContatto } from "@bds/internauta-model";
import { SelectionModes, Apps } from "../utils/app-constants";

//import per permessi
import { EntitiesLoaderService } from "../services/entities-loader.service";
import { OggettonePermessiEntitaGenerator } from "@bds/common-tools";
import { PermessiContattoService } from "../services/permessi-contatto.service";
import { PermessiUtils } from "../utils/permessi-utils";

@Component({
  selector: "app-group-editing",
  templateUrl: "./group-editing.component.html",
  styleUrls: ["./group-editing.component.scss"],
  standalone: false,
})
export class GroupEditingComponent implements OnInit, OnDestroy {
  public categoriaContattoEnum = CategoriaContatto; // Faccio queto per poter usare l'enum nel html
  public group: Contatto = new Contatto();
  public groupForm: UntypedFormGroup;
  public contactsFound: Contatto[];
  public contactChosen: Contatto;
  public detailsFound: DettaglioContatto[];
  public detailChosen: DettaglioContatto;
  public editMode: boolean = false;
  public idGroup: number;
  public groupLoaded = false;

  //roba per permessi
  public elementsFound: any[] = [];
  private permessiDaSpegnere: PermessoEntitaStoredProcedure[] = [];
  public contattiSelezionatiACuiDarePermesso: GenericEntityContainer[] = [];
  public permessiUtils = new PermessiUtils();

  private subscriptions: Subscription[] = [];
  private utenteUtilities: UtenteUtilities;
  private selectionModeActive: SelectionModes = SelectionModes.OFF;
  private callerApp: Apps = Apps.NONE;

  public filterCategoriaPerRicercaContatti: string = "TUTTO";
  private subscriptionPerSearchContact: Subscription;

  constructor(
    private route: ActivatedRoute,
    private formBuilder: UntypedFormBuilder,
    private messageService: MessageService,
    private loginService: JwtLoginService,
    private contatctService: ContattoService,
    private dettaglioContattoService: DettaglioContattoService,
    private router: Router,
    private customContactService: CustomContactService,
    private entitiesLoaderService: EntitiesLoaderService,
    private permissionManagerService: PermessiContattoService
  ) {}

  ngOnInit() {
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
    this.subscriptions.push(
      this.customContactService.callerApp.subscribe((app: Apps) => {
        this.callerApp = app;
      })
    );
    this.route.params.subscribe((params: Params) => {
      // console.log(params);
      this.editMode = params.id != null;
      this.idGroup = params.id;
      if (this.editMode) {
        this.loadGroup(this.idGroup);
      } else {
        this.groupFormInit();
      }
    });
  }

  private groupFormInit() {
    let descrizione = "";
    let isRiservato = false;
    let elencoContatti = this.formBuilder.array([], [Validators.required, Validators.minLength(2)]);
    if (this.editMode) {
      descrizione = this.group.descrizione;
      isRiservato = this.group.riservato;
      if (this.group.contattiDelGruppoList) {
        for (let gruppoContatto of this.group.contattiDelGruppoList) {
          if (gruppoContatto.idContatto.titolo != null) {
            elencoContatti.push(
              this.formBuilder.group({
                descrizione: this.formBuilder.control({
                  value: gruppoContatto.idContatto.titolo + " " + gruppoContatto.idContatto.descrizione,
                  disabled: true,
                }),
                infoContatto: this.formBuilder.control(gruppoContatto),
                descrizioneMezzo: this.formBuilder.control({ value: gruppoContatto.idDettaglioContatto, disabled: false }),
              })
            );
          } else {
            elencoContatti.push(
              this.formBuilder.group({
                descrizione: this.formBuilder.control({ value: gruppoContatto.idContatto.descrizione, disabled: true }),
                infoContatto: this.formBuilder.control(gruppoContatto),
                descrizioneMezzo: this.formBuilder.control({ value: gruppoContatto.idDettaglioContatto, disabled: false }),
              })
            );
          }
          // console.log("elenco contatti di un Gruppo", elencoContatti);
        }
      }
    }
    this.groupForm = this.formBuilder.group({
      riservato: this.formBuilder.control(isRiservato),
      descrizione: this.formBuilder.control(descrizione, [Validators.required, Validators.minLength(3)]),
      elencoContatti: elencoContatti,
    });
    this.groupLoaded = true;
  }

  get formGroup() {
    return this.groupForm.controls;
  }

  get elencoContattiDiUnGruppo() {
    return this.groupForm.controls.elencoContatti as UntypedFormArray;
  }

  onSave() {
    const newGroup: Contatto = new Contatto();
    newGroup.riservato = this.groupForm.value.riservato;
    newGroup.descrizione = this.groupForm.value.descrizione;

    newGroup.contattiDelGruppoList = this.groupForm.value.elencoContatti.map((elem) => {
      elem.infoContatto.idDettaglioContatto = elem.descrizioneMezzo;
      if (elem.infoContatto.id) {
        return {
          id: elem.infoContatto.id,
          idContatto: { id: elem.infoContatto.idContatto.id },
          idDettaglioContatto: { id: elem.infoContatto.idDettaglioContatto.id },
          version: elem.infoContatto.version,
        };
      } else {
        return {
          idContatto: { id: elem.infoContatto.idContatto.id },
          idDettaglioContatto: { id: elem.infoContatto.idDettaglioContatto.id },
        };
      }
    });

    if (this.groupForm.status === "VALID") {
      this.groupForm.markAsUntouched(); // needed in order to bypass the GUARD
      this.customContactService.manageProgressBar({ enable: true, caller: "SAVE_GROUP" } as ProgressBarEvent);
      if (this.editMode) {
        newGroup.version = this.group.version;
        this.contatctService.patchHttpCall(newGroup, this.idGroup).subscribe(
          (res: Contatto) => {
            this.managePermessiAndSave(res);

            let testoDaMostrare: string = "Gruppo salvato con successo";

            if (res.contattiConDomiciliDigitaliModificati && res.contattiConDomiciliDigitaliModificati.length > 0) {
              testoDaMostrare = "Ai seguenti contatti è stato sostituito il mezzo con il domicilio digitale: ";
              let descrizioneContatti = "";
              res.contattiConDomiciliDigitaliModificati.forEach((c: Contatto) => {
                descrizioneContatti = descrizioneContatti + c.descrizione + ", ";
              });
              testoDaMostrare = testoDaMostrare + descrizioneContatti;
            }

            this.messageService.add({
              severity: "info",
              summary: "Successo",
              detail: testoDaMostrare,
            });
            // console.log("salvato coib successo res:", res);
            this.customContactService.manageProgressBar({ enable: false, caller: "SAVE_GROUP" } as ProgressBarEvent);
            this.router.navigate(["../", "detail", { id: res.id, categoria: res.categoria }], {
              relativeTo: this.route,
              queryParams: {
                mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal",
                from: this.callerApp,
              },
            });
          },
          (err) => {
            this.customContactService.manageProgressBar({ enable: false, caller: "SAVE_GROUP" } as ProgressBarEvent);
            this.messageService.add({
              severity: "error",
              summary: "Errore",
              detail: "Errore durante il salvataggio. Contattare Babelcare",
            });
          }
        );
      } else {
        this.fillGroupWithInitialFields(newGroup);
        this.contatctService.postHttpCall(newGroup).subscribe(
          (res: Contatto) => {
            this.group = res;
            this.managePermessiAndSave(res);
            this.messageService.add({
              severity: "info",
              summary: "Successo",
              detail: "Contatto salvato con successo",
            });
            // console.log("salvato coib successo res:", res);
            this.customContactService.manageProgressBar({ enable: false, caller: "SAVE_GROUP" } as ProgressBarEvent);
            this.router.navigate(["../", "detail", { id: res.id, categoria: res.categoria }], {
              relativeTo: this.route,
              queryParams: {
                mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal",
                from: this.callerApp,
              },
            });
          },
          (err) => {
            this.customContactService.manageProgressBar({ enable: false, caller: "SAVE_GROUP" } as ProgressBarEvent);
            this.messageService.add({
              severity: "error",
              summary: "Errore",
              detail: "Errore durante il salvataggio. Contattare Babelcare",
            });
          }
        );
      }
    }
  }

  private fillGroupWithInitialFields(c: Contatto) {
    c.categoria = this.categoriaContattoEnum.GRUPPO;
    c.tipo = TipoContatto.VARIO;
    c.idUtenteCreazione = { id: this.utenteUtilities.getUtente().id } as Utente;
    c.idPersonaCreazione = {
      id: this.utenteUtilities.getUtente().idPersona.id,
    } as Persona;
    c.provenienza = "baborg";
    c.modificabile = true;
    c.daVerificare = false;
    c.eliminato = false;
    c.idAziende = this.utenteUtilities.getUtente().aziendeAttive.map((azienda) => azienda.id);
    // c.idAziende = this.utenteUtilities.getUtente().aziende.map(azienda => azienda.id);
  }

  onCancel() {
    this.groupForm.markAsUntouched();
    if (this.editMode) {
      this.router.navigate(["../", "detail", { id: this.idGroup, categoria: "GRUPPO" }], {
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

  public removeZoneFromTime(date: string): string {
    return date.replace(/\[\w+\/\w+\]$/, "");
  }

  onDeleteContattoDelGruppo(index: number) {
    this.group.contattiDelGruppoList.splice(index, 1);
    this.elencoContattiDiUnGruppo.removeAt(index);
  }

  /**
   * Meotdo chiamato dal click sul radiobutton
   * se l'autocomplete ha un valore allora devo far partire la ricerca con il filtro selezionato
   */
  public filterCategoriaPerSearchContact(autocompleteRicercaContatti: any): void {
    console.log("autocompleteRicercaContatti", autocompleteRicercaContatti);
  }

  /**
   * Si occupa della ricerca di contatti.
   * @param event
   */
  public searchContact(event): void {
    if (this.subscriptionPerSearchContact) {
      this.subscriptionPerSearchContact.unsubscribe();
    }
    this.customContactService.manageProgressBar({ enable: true, caller: "SEARCH_CONTACT_FOR_GROUP" } as ProgressBarEvent);
    // console.log(event);
    const projection = "CustomContattoWithDettaglioContattoAndDomicilioDigitale"; //ENTITIES_STRUCTURE.rubrica.contatto.standardProjections.ContattoWithPlainFields;
    const filtersAndSorts: FiltersAndSorts = new FiltersAndSorts();
    filtersAndSorts.addFilter(new FilterDefinition("tscol", FILTER_TYPES.not_string.equals, event.query));

    console.log("this.filterCategoriaPerRicercaContatti", this.filterCategoriaPerRicercaContatti);

    if (this.filterCategoriaPerRicercaContatti === "TUTTO") {
      filtersAndSorts.addFilter(
        new FilterDefinition("categoria", FILTER_TYPES.not_string.equals, this.categoriaContattoEnum.ESTERNO)
      );
      filtersAndSorts.addFilter(
        new FilterDefinition("categoria", FILTER_TYPES.not_string.equals, this.categoriaContattoEnum.STRUTTURA)
      );
      filtersAndSorts.addFilter(
        new FilterDefinition("categoria", FILTER_TYPES.not_string.equals, this.categoriaContattoEnum.PERSONA)
      );
    }
    if (this.filterCategoriaPerRicercaContatti === "PERSONA") {
      filtersAndSorts.addFilter(
        new FilterDefinition("categoria", FILTER_TYPES.not_string.equals, this.categoriaContattoEnum.PERSONA)
      );
    }
    if (this.filterCategoriaPerRicercaContatti === "STRUTTURA") {
      filtersAndSorts.addFilter(
        new FilterDefinition("categoria", FILTER_TYPES.not_string.equals, this.categoriaContattoEnum.STRUTTURA)
      );
    }
    if (this.filterCategoriaPerRicercaContatti === "ESTERNO") {
      filtersAndSorts.addFilter(
        new FilterDefinition("categoria", FILTER_TYPES.not_string.equals, this.categoriaContattoEnum.ESTERNO)
      );
    }
    filtersAndSorts.addFilter(new FilterDefinition("eliminato", FILTER_TYPES.not_string.equals, false));
    //filtersAndSorts.addSort(new SortDefinition("categoria", SORT_MODES.asc)); // per far comparire prima gli interni
    filtersAndSorts.addSort(new SortDefinition("ranking", SORT_MODES.desc));
    this.subscriptionPerSearchContact = this.contatctService
      .getData(projection, filtersAndSorts, null, null)
      .subscribe((data) => {
        this.customContactService.manageProgressBar({ enable: false, caller: "SEARCH_CONTACT_FOR_GROUP" } as ProgressBarEvent);
        if (data && data.results) {
          data.results.forEach((r: Contatto) => {
            if (!!r.titolo) {
              r["descrizioneCustom"] = r.titolo + " " + r.descrizione;
            } else {
              r["descrizioneCustom"] = r.descrizione;
            }
            //if (r.categoria === this.categoriaContattoEnum.PERSONA) {
            const dettaglio: DettaglioContatto = r.dettaglioContattoList.find((d) => d.principale && !d.eliminato);
            if (dettaglio && r.categoria !== "STRUTTURA") {
              r["descrizioneCustom"] = r["descrizioneCustom"] + " (" + dettaglio.descrizione + ")";
            }
            //}
          });
          this.contactsFound = data.results;
        }
      });
  }

  /**
   *
   * @param event
   */
  public searchDetail(event, contattoForm): void {
    this.customContactService.manageProgressBar({
      enable: true,
      caller: "SEARCH_DETAIL_FOR_CONTACT_IN_GROUP",
    } as ProgressBarEvent);
    // console.log(event);
    const projection = "DettaglioContattoWithPlainFields";
    const filtersAndSorts: FiltersAndSorts = new FiltersAndSorts();
    // filtersAndSorts.addFilter(new FilterDefinition("descrizione", FILTER_TYPES.string.containsIgnoreCase, event.query));
    filtersAndSorts.addFilter(
      new FilterDefinition("idContatto", FILTER_TYPES.not_string.equals, contattoForm.get("infoContatto").value.idContatto.id)
    );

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

  /**
   *
   * @param contattoScelto
   */
  public onSelectContattoScelto(contatto: Contatto) {
    if (!this.group.contattiDelGruppoList) {
      this.group.contattiDelGruppoList = [];
    }
    const cg = new GruppiContatti();
    if (!this.group.contattiDelGruppoList.some((elem) => elem.idContatto.id === contatto.id)) {
      // contattiDelGruppoList è una lista di GruppoContatto
      cg.idContatto = {
        id: contatto.id,
        categoria: contatto.categoria,
        descrizione: contatto.descrizione,
        version: contatto.version,
      } as Contatto;
      const idDettaglioContattoDomicilioDigitale: DettaglioContatto = contatto.dettaglioContattoList.find(
        (dc: DettaglioContatto) => {
          return dc.domicilioDigitale;
        }
      );
      const idDettaglioContattoPrincipale: DettaglioContatto = contatto.dettaglioContattoList.find((dc) => dc.principale);
      let idDettaglioContattoDaInserire: DettaglioContatto = idDettaglioContattoPrincipale;
      if (idDettaglioContattoDomicilioDigitale) {
        idDettaglioContattoDaInserire = idDettaglioContattoDomicilioDigitale;
      }
      this.group.contattiDelGruppoList.push(cg);
      if (!!contatto.titolo) {
        contatto["descrizioneCustom"] = contatto.titolo + " " + contatto.descrizione;
      } else {
        contatto["descrizioneCustom"] = contatto.descrizione;
      }

      this.elencoContattiDiUnGruppo.push(
        this.formBuilder.group({
          descrizione: this.formBuilder.control({ value: contatto["descrizioneCustom"], disabled: true }),
          infoContatto: this.formBuilder.control(cg, [Validators.required]),
          descrizioneMezzo: this.formBuilder.control({ value: idDettaglioContattoDaInserire, disabled: false }),
        })
      );
      this.elencoContattiDiUnGruppo.markAsTouched();
      this.elencoContattiDiUnGruppo.markAsDirty();
    } else {
      this.messageService.add({
        severity: "warn",
        summary: "Attenzione",
        detail: "Non si possono inserire duplicati",
      });
    }
    setTimeout(() => {
      this.contactChosen = null;
    }, 0);
  }

  public onSelectDetailScelto(dettaglio: DettaglioContatto) {
    // if (!dettaglio.domicilioDigitale){
    // 	const dettaglioContattoConDomicilioDigitale: DettaglioContatto = dettaglio.idContatto.dettaglioContattoList.find(
    // 		(dettaglioContatto:DettaglioContatto) => {dettaglioContatto.domicilioDigitale}
    // 	);
    // 	console.log("il contatto ha un domicilio digitaleeeeeeeee");
    // 	console.log(dettaglioContattoConDomicilioDigitale);
    // }
  }

  private loadGroup(id: number): void {
    const projection = ENTITIES_STRUCTURE.rubrica.contatto.customProjections.CustomContattoGruppoDetail;
    const filtersAndSorts: FiltersAndSorts = new FiltersAndSorts();
    filtersAndSorts.addFilter(new FilterDefinition("id", FILTER_TYPES.not_string.equals, id));
    this.customContactService.manageProgressBar({ enable: true, caller: "LOADING_GROUP_EDITING" } as ProgressBarEvent);
    this.subscriptions.push(
      this.contatctService.getData(projection, filtersAndSorts, null, null).subscribe(
        (res) => {
          this.customContactService.manageProgressBar({ enable: false, caller: "LOADING_GROUP_EDITING" } as ProgressBarEvent);
          if (res) {
            this.group = res.results[0];
            this.groupFormInit();
          }
        },
        (err) => {
          this.customContactService.manageProgressBar({ enable: true, caller: "LOADING_GROUP_EDITING" } as ProgressBarEvent);
          this.messageService.add({
            severity: "error",
            summary: "Errore nel backend",
            detail: "Errore durante il caricamento del gruppo. Contattare Babelcare.",
          });
        }
      )
    );
  }

  ngOnDestroy() {
    this.subscriptions.forEach((subscription) => {
      subscription.unsubscribe();
    });
  }

  //funzioni per permessi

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

  public togliDaPermessiPresenti(permesso: PermessoEntitaStoredProcedure, index: number) {
    this.permessiDaSpegnere = this.permessiUtils.togliDaPermessiPresenti(permesso, index, this.permessiDaSpegnere, this.group);

    //if (!this.permessiDaSpegnere.some((permessoEntita: PermessoEntitaStoredProcedure) => permessoEntita.soggetto.id_provenienza === permesso.soggetto.id_provenienza)) {
    //	const permessoEliminato = this.group.permessiContatto.splice(index, 1);
    //	this.permessiDaSpegnere.push(permessoEliminato[0]);
    //}
    // console.log('%c permessoEliminato ', 'background-color:yellow', permessoEliminato);
    // console.log('%c permessiDaEliminare ', 'background-color:blue', this.permessiDaEliminare);
  }

  public togliDaPermessiDaAggiungere(addendum: any) {
    this.contattiSelezionatiACuiDarePermesso = this.permessiUtils.togliDaPermessiDaAggiungere(
      addendum,
      this.contattiSelezionatiACuiDarePermesso
    );

    // console.log("togliDaPermessiDaAggiungere", addendum);
    //const index = this.contattiSelezionatiACuiDarePermesso.indexOf(addendum, 0);
    //if (index > -1) {
    //this.contattiSelezionatiACuiDarePermesso.splice(index, 1);
    //}
    // console.log("e ora...", this.addendaPermissions);
  }

  public onSelectContattoSceltoPermesso(selectedContact: any) {
    let isPermessoPresent: boolean = false;
    let isPermessoAdded = false;
    if (!!this.group.permessiContatto && this.group.permessiContatto.length > 0) {
      isPermessoPresent = this.group.permessiContatto.some((permessoEntita: PermessoEntitaStoredProcedure) => {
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

  private managePermessiAndSave(contact: Contatto) {
    console.log("managePermessiAndSave");
    this.permessiUtils.managePermessiAndSave(
      contact,
      this.permessiDaSpegnere,
      this.contattiSelezionatiACuiDarePermesso,
      this.group,
      this.permissionManagerService,
      this.messageService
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
