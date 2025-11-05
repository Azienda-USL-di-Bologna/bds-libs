import { DatePipe } from "@angular/common";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { UtilityFunctions } from "@bds/common-tools";
import {
  Azienda,
  BaseUrlType,
  CategoriaContatto,
  ConfigurazioneService,
  Contatto,
  ContattoService,
  CUSTOM_SERVER_METHODS,
  DettaglioContatto,
  Email,
  getInternautaUrl,
  GroupContactsListTransient,
  Indirizzo,
  ParametroAziende,
  Persona,
  Telefono,
  TipoContatto,
  TipoDettaglio,
  Utente,
} from "@bds/internauta-model";
import { JwtLoginService, UtenteUtilities } from "@bds/jwt-login";
import { BehaviorSubject, Observable, Subscription } from "rxjs";
import {
  Apps,
  FoundValue,
  SelectedContactStatus,
  SelectedContactType,
  SelectionModes,
  SelectionOperation,
  VisualizationRequest,
} from "../utils/app-constants";
import { ConfirmationService } from "primeng/api";

@Injectable({
  providedIn: "root",
})
export class CustomContactService extends ContattoService {
  private _contactEvent = new BehaviorSubject<Contatto[]>(null);
  private _progressBarEvent = new BehaviorSubject<ProgressBarEvent>(null);
  private _selectionModeActive = new BehaviorSubject<SelectionModes>(null);
  private _selectedContactEvent = new BehaviorSubject<SelectedContact>(null); // viene selezionato nella parte sinistra A/CC un contatto selezionato
  private _onSelectContactEvent = new BehaviorSubject<SelectedContact>(null); // l'utente ha appena cliccato A/CC
  private _callerApplication = new BehaviorSubject<Apps>(null);
  private _visualizationRequest = new BehaviorSubject<VisualizationRequest[]>(null);
  private _showPopupMergeContatti = new BehaviorSubject<boolean>(false);
  private _originalContactToMergeId = new BehaviorSubject<number>(null);
  private _originalContactToMergeCategory = new BehaviorSubject<string>(null);
  private _similarContactToMergeId = new BehaviorSubject<number>(null);
  private _similarContactToMergeCategory = new BehaviorSubject<string>(null);
  private _contactSimilarities = new BehaviorSubject<Array<FoundValue>>(null);
  private selectionModeActiveVar = SelectionModes.OFF;
  private _estemporaneoMode = new BehaviorSubject<boolean>(false);
  private _idAziendeConRecuperaDomicilioDigitaleInadAttivo: number[] = null;
  private selectedContactsStrutturaLists: SelectedContactLists;

  public _callerData: ExternalAppData;
  public allSelectedContact: SelectedContact[] = [];
  private subscriptions: Subscription[] = [];
  private utenteUtilities: UtenteUtilities;
  public sendingSelectedContactsToExternalApp = false;
  authKey: string;
  private confirmationService: ConfirmationService;

  constructor(
    protected _http: HttpClient,
    protected _datepipe: DatePipe,
    private loginService: JwtLoginService,
    private configurazioneService: ConfigurazioneService
  ) {
    super(_http, _datepipe);
    // console.log("CustomContactService Constructor");

    this.subscriptions.push(
      this.loginService.loggedUser$.subscribe((u: UtenteUtilities) => {
        if (u) {
          this.utenteUtilities = u;

          if (
            this._callerData?.visualizationRequests?.includes(VisualizationRequest.DESTINATARI_INTERNI) &&
            this._callerData?.visualizationRequests?.includes(VisualizationRequest.FILTER_GROUPS)
          ) {
            //le strutture destinatarie che arrivano da legacy non avranno popolate le aziende, inserisco quindi quella dell'utente loggato
            //devo però aspettare di avere l'azienda dall'utente loggato perciò lo metto anche qua
            const azienda = this.utenteUtilities.getUtente().aziendaLogin;
            if (this.selectedContactsStrutturaLists.A && this.selectedContactsStrutturaLists.A.length > 0) {
              this.selectedContactsStrutturaLists.A = this.selectedContactsStrutturaLists.A.map((c) => ({
                ...c,
                contact: {
                  ...c.contact,
                  idAziende: Array.isArray(c.contact.idAziende) ? c.contact.idAziende : [azienda.id],
                },
              }));
            }
            if (this.selectedContactsStrutturaLists.CC && this.selectedContactsStrutturaLists.CC.length > 0) {
              this.selectedContactsStrutturaLists.CC = this.selectedContactsStrutturaLists.CC.map((c) => ({
                ...c,
                contact: {
                  ...c.contact,
                  idAziende: Array.isArray(c.contact.idAziende) ? c.contact.idAziende : [azienda.id],
                },
              }));
            }
          }
        }
      })
    );
  }

  /******************************************************************
   * GETTER DEGLI OBSERVABLE
   */
  public get contactEvent(): Observable<Contatto[]> {
    return this._contactEvent.asObservable();
  }

  public get progressBarEvent(): Observable<ProgressBarEvent> {
    return this._progressBarEvent.asObservable();
  }

  public get selectionModeActive(): Observable<SelectionModes> {
    return this._selectionModeActive.asObservable();
  }

  public get selectedContactEvent(): Observable<SelectedContact> {
    return this._selectedContactEvent.asObservable();
  }

  public get onSelectContactEvent(): Observable<SelectedContact> {
    return this._onSelectContactEvent.asObservable();
  }

  public get callerApp(): Observable<Apps> {
    return this._callerApplication.asObservable();
  }

  public get visualizationRequest(): Observable<VisualizationRequest[]> {
    return this._visualizationRequest.asObservable();
  }

  public get estemporaneoMode(): Observable<boolean> {
    return this._estemporaneoMode.asObservable();
  }

  public get showPopupMergeContatti(): Observable<boolean> {
    return this._showPopupMergeContatti.asObservable();
  }

  public get originalContactToMergeId(): Observable<number> {
    return this._originalContactToMergeId;
  }

  public get originalContactToMergeCategory(): Observable<string> {
    return this._originalContactToMergeCategory;
  }

  public get similarContactToMergeId(): Observable<number> {
    return this._similarContactToMergeId;
  }

  public get similarContactToMergeCategory(): Observable<string> {
    return this._similarContactToMergeCategory;
  }

  public get contactSimilarities(): Observable<Array<FoundValue>> {
    return this._contactSimilarities;
  }

  /******************************************************************
   * SETTER DEGLI OBSERVABLE
   */
  public manageContactsSelection(selectedContacts: Contatto[]) {
    this._contactEvent.next(selectedContacts);
  }

  public manageProgressBar(e: ProgressBarEvent) {
    this._progressBarEvent.next(e);
  }

  public manageSelectionMode(e: SelectionModes) {
    this.selectionModeActiveVar = e;
    this._selectionModeActive.next(e);
  }

  public manageSelectedContactSelection(e: SelectedContact) {
    this._selectedContactEvent.next(e);
  }

  public manageOnSelectContact(e: SelectedContact) {
    this._onSelectContactEvent.next(e);
  }

  public manageCallerApp(app: Apps) {
    this._callerApplication.next(app);
  }

  public manageVisualizationRequests(visualizationRequest: VisualizationRequest[]) {
    this._visualizationRequest.next(visualizationRequest);
  }

  public manageShowPopupMergeContatti(show: boolean) {
    this._showPopupMergeContatti.next(show);
  }

  public manageEstemporaneoMode(show: boolean) {
    this._estemporaneoMode.next(show);
  }

  public manageOriginalContactToMerge(contactId: number, contactCategory: string) {
    this.manageOriginalContactToMergeId(contactId);
    this.manageOriginalContactToMergeCategory(contactCategory);
  }

  public manageOriginalContactToMergeId(contactId: number) {
    this._originalContactToMergeId.next(contactId);
  }

  public manageOriginalContactToMergeCategory(categoria: string) {
    this._originalContactToMergeCategory.next(categoria);
  }

  public manageSimilarContactToMerge(contactId: number, contactCategory: string) {
    this.manageSimilarContactToMergeId(contactId);
    this.manageSimilarContactToMergeCategory(contactCategory);
  }

  public manageSimilarContactToMergeId(contactId: number) {
    this._similarContactToMergeId.next(contactId);
  }

  public manageSimilarContactToMergeCategory(categoria: string) {
    this._similarContactToMergeCategory.next(categoria);
  }

  public manageContactSimilarities(similarities: Array<FoundValue>) {
    this._contactSimilarities.next(similarities);
  }

  /***********************************************************************
   * CHIAMATE A CONTROLLER CUSTOM
   */
  public getSimilarities(object: Contatto): Observable<any> {
    const apiUrl = getInternautaUrl(BaseUrlType.Rubrica) + "/" + CUSTOM_SERVER_METHODS.getSimilarities;
    // console.log(apiUrl);
    return this._http.post(apiUrl, object);
  }

  public sendSelectedContactsToExternalApp(): Observable<any> {
    return new Observable<any>((resolver) => {
      this.sendingSelectedContactsToExternalApp = true;
      this.manageProgressBar({
        enable: true,
        caller: "SEND_SELECTED_CONTACTS",
      } as ProgressBarEvent);

      const apiUrl = getInternautaUrl(BaseUrlType.Rubrica) + "/" + CUSTOM_SERVER_METHODS.sendSelectedContactsToExternalApp;
      // console.log(apiUrl);
      // console.log("i'm in1");
      this._callerData.estemporaneiToAddToRubrica = this.createEstemporaneiContactsList(this.allSelectedContact);

      const savingData: any = Object.assign({}, this._callerData);

      //Prima di passare i dati a pico, vorrei che il contatto avesse anche il titolo nella descrizione
      savingData.selectedContactsLists.MITTENTE.forEach((selectedContact: SelectedContact) => {
        if (selectedContact.contact.titolo && selectedContact.contact.titolo !== null && selectedContact.contact.titolo !== "") {
          selectedContact.contact.descrizione = selectedContact.contact.titolo + " " + selectedContact.contact.descrizione;
        }
      });
      savingData.selectedContactsLists.A.forEach((selectedContact: SelectedContact) => {
        if (selectedContact.contact.titolo && selectedContact.contact.titolo !== null && selectedContact.contact.titolo !== "") {
          selectedContact.contact.descrizione = selectedContact.contact.titolo + " " + selectedContact.contact.descrizione;
        }
        if (selectedContact.contact.categoria === "GRUPPO") {
          selectedContact.contact.contattiDelGruppoListTransient.forEach((elementGruppo: GroupContactsListTransient) => {
            if (elementGruppo.contact.titolo && elementGruppo.contact.titolo !== null && elementGruppo.contact.titolo !== "") {
              elementGruppo.contact.descrizione = elementGruppo.contact.titolo + " " + elementGruppo.contact.descrizione;
            }
          });
        }
      });
      savingData.selectedContactsLists.CC.forEach((selectedContact: SelectedContact) => {
        if (selectedContact.contact.titolo && selectedContact.contact.titolo !== null && selectedContact.contact.titolo !== "") {
          selectedContact.contact.descrizione = selectedContact.contact.titolo + " " + selectedContact.contact.descrizione;
        }
        if (selectedContact.contact.categoria === "GRUPPO") {
          selectedContact.contact.contattiDelGruppoListTransient.forEach((elementGruppo: GroupContactsListTransient) => {
            if (elementGruppo.contact.titolo && elementGruppo.contact.titolo !== null && elementGruppo.contact.titolo !== "") {
              elementGruppo.contact.descrizione = elementGruppo.contact.titolo + " " + elementGruppo.contact.descrizione;
            }
          });
        }
      });

      //se devo mandare i destinatari interni presi dai gruppi uso la variabile in cui ho salvato le strutture contenute nei gruppi selezionati
      if (
        this._callerData.visualizationRequests?.includes(VisualizationRequest.DESTINATARI_INTERNI) &&
        this._callerData.visualizationRequests?.includes(VisualizationRequest.FILTER_GROUPS)
      ) {
        const aziendaLogin: Azienda = this.utenteUtilities.getUtente().aziendaLogin;
        //levo le strutture che non sono dell'azienda con cui l'utente è loggato
        this.selectedContactsStrutturaLists.CC = this.selectedContactsStrutturaLists.CC.filter(
          (selectedContact: SelectedContact) => selectedContact.contact.idAziende.includes(aziendaLogin.id)
        );
        //inoltre elimino dalla descrizione l'azienda e la casella presente nel contatto
        this.selectedContactsStrutturaLists.CC.forEach((selectedContact: SelectedContact) => {
          selectedContact.contact.id;
          selectedContact.contact.descrizione = selectedContact.contact.descrizione
            .replace(new RegExp(`\\[\\s*${aziendaLogin.nome}[^\\]]*\\]`, "g"), "")
            .trim();
        });
        //se nelle strutture non è presente il mezzo lo metto a Babel
        console.log("mezzo prima", this.selectedContactsStrutturaLists.CC)
        this.selectedContactsStrutturaLists.A = this.selectedContactsStrutturaLists.A.map((c) => ({
          ...c,
          address: {
            ...c.address,
            mezzo: c.address.mezzo ? c.address.mezzo : TypeMezzo.Babel,
          },
        }));
        this.selectedContactsStrutturaLists.CC = this.selectedContactsStrutturaLists.CC.map((c) => ({
          ...c,
          address: {
            ...c.address,
            mezzo: c.address.mezzo ? c.address.mezzo : TypeMezzo.Babel,
          },
        }));
        console.log("mezzo ", this.selectedContactsStrutturaLists.CC)
        //metto poi il contenuto nelle liste di contatti selezionati da salvare
        savingData.selectedContactsLists = JSON.parse(JSON.stringify(this.selectedContactsStrutturaLists));
      }
      savingData.selectedContactsLists = JSON.stringify(savingData.selectedContactsLists); // Converto la lista in stringa perché a inde piace così
      if (this._callerData.visualizationRequests) {
        savingData.visualizationRequests = JSON.stringify(this._callerData.visualizationRequests); // Come sopra
      } /*else {
        savingData.visualizationRequests = "[]";
      }*/
      // console.log("i'm in2");

      console.log("%c Questo il dato che si vuole salvare: ", "background-color: blue;", savingData);
      this._http.post(apiUrl, savingData).subscribe(
        (res) => {
          this.manageProgressBar({
            enable: false,
            caller: "SEND_SELECTED_CONTACTS",
          } as ProgressBarEvent);
          window.close();
          this.sendingSelectedContactsToExternalApp = false;
          resolver.next(res);
        },
        (err) => {
          this.manageProgressBar({
            enable: false,
            caller: "SEND_SELECTED_CONTACTS",
          } as ProgressBarEvent);
          this.sendingSelectedContactsToExternalApp = false;
          console.log("errore", err);
          resolver.error(err);
        }
      );
    });
  }

  /**
   * Questa funzione viene chiamata quando si vuole aggiungere un contatto ai contatti selezionati.
   */
  public manageSelectedContact(
    contact: SelectedContact,
    type: SelectedContactType,
    mode: string,
    addressDaSostituire?: DettaglioContatto
  ) {
    contact.contact["id_vecchio"] = null; //questa roba qua serve alle aplicazione inde, va tolta in fase di refactoring
    if (mode === "SOSTITUISCE") {
      if (this.selectionModeActiveVar === SelectionModes.MITTENTE) {
        console.log("svuotaSelectedContactsListsMittente");
        this.svuotaSelectedContactsListsMittente();
      } else {
        let index = this.allSelectedContact.map((e) => e.address.descrizione).indexOf(addressDaSostituire.descrizione);
        if (index > -1) {
          this.allSelectedContact.splice(index, 1);
        }
        index = this._callerData.selectedContactsLists["A"]
          .map((e) => e.address.descrizione)
          .indexOf(addressDaSostituire.descrizione);
        if (index > -1) {
          this._callerData.selectedContactsLists["A"].splice(index, 1);
        }
        index = this._callerData.selectedContactsLists["CC"]
          .map((e) => e.address.descrizione)
          .indexOf(addressDaSostituire.descrizione);
        if (index > -1) {
          this._callerData.selectedContactsLists["CC"].splice(index, 1);
        }
      }
    }
    this.allSelectedContact.push(contact);
    this.allSelectedContact = [...this.allSelectedContact];
    //se il contatto è una struttura che proviene da un gruppo perché sto inserendo solo destinatari interni contenuti in gruppi,
    // lo inserisco anzi nell'oggetto apposito.
    // Faccio anche attenzione a evitare duplicati
    if (
      this._callerData.visualizationRequests?.includes(VisualizationRequest.DESTINATARI_INTERNI) &&
      this._callerData.visualizationRequests?.includes(VisualizationRequest.FILTER_GROUPS) &&
      contact.contact.categoria == CategoriaContatto.STRUTTURA
    ) {
      const strutturaAlreadyPresentInA: boolean = this.selectedContactsStrutturaLists["A"].some(
        (c) => c.contact.idEsterno === contact.contact.idEsterno
      );
      const strutturaAlreadyPresentInCC: boolean = this.selectedContactsStrutturaLists["CC"].some(
        (c) => c.contact.idEsterno === contact.contact.idEsterno
      );
      if (!strutturaAlreadyPresentInA && !strutturaAlreadyPresentInCC) this.selectedContactsStrutturaLists[type].push(contact);
    } else {
      this._callerData.selectedContactsLists[type].push(contact);
    }
    this._callerData.selectedContactsLists[type] = [...this._callerData.selectedContactsLists[type]];
    contact.type = type;
    this.manageOnSelectContact(contact);
    console.log("ecco _callerData", this._callerData);
    // console.log("%c caller app: ","background-color: blue;", this.callerApp);
    if (type === "MITTENTE") {
      setTimeout(() => {
        this.sendMittente();
      }, 0);
    }
  }

  public svuotaSelectedContactsListsMittente() {
    this.allSelectedContact = [];
    this._callerData.selectedContactsLists["MITTENTE"] = [];
  }

  private sendMittente() {
    this.sendSelectedContactsToExternalApp().subscribe(
      (res) => {
        console.log("Salvataggio ok");
      },
      (err) => {
        const messaggio = `Errore nel salvataggio del mittente nel documento `;
      }
    );
  }

  /**
   * Questa funzione prende dal SessionStorage i destinatari già selezionati nel documento chiamante
   */
  public getExternalDataFromSessionStorage(): SelectionModes {
    // la funzione atob server per decodificare la stringa base64 con cui viene passato dataForRubricaInternauta per evitare problemi coi caratteri strambi
    if (!!sessionStorage.getItem("dataForRubricaInternauta")) {
      this._callerData = JSON.parse(UtilityFunctions.b64DecodeUnicode(sessionStorage.getItem("dataForRubricaInternauta")));
    }

    if (!this._callerData) {
      // rubrica/list-start?mode=selection&from=procton
      // const fakemittente = atob("eyJtb2RlIjoiTUlUVEVOVEUiLCJhcHAiOiJwcm9jdG9uIiwiY29kaWNlQXppZW5kYSI6IjEwNSIsImd1aWQiOiJEQkQ4OTAwRS1DNEY0LUM2NUEtQTY5NS0xM0YwNUFFMDRENEYiLCJzZWxlY3RlZENvbnRhY3RzTGlzdHMiOnsiTUlUVEVOVEUiOlt7ImFkZHJlc3MiOnsiZGVzY3JpemlvbmUiOiJjZHNjZHNAc2Nkc2RzYy5kY3NzY2Rkc2MiLCJtZXp6byI6IlBvc3RlbCIsImlkU3RydXR0dXJhQXJnbyI6IiJ9LCJjb250YWN0Ijp7ImRlc2NyaXppb25lIjoiZHNjc2QiLCJjYXRlZ29yaWEiOiJFU1RFUk5PIiwiaWQiOjB9fV19LCJnbG9nUGFyYW1zIjoie1wiaWRVdGVudGVJbXBlcnNvbmF0b1wiOlwiZi5ndXNlbGxhXCIsXCJ1cHBlckxvZ0lkXCI6NDkzOTEyLFwiaWRTZXNzaW9uTG9nXCI6MCxcImFtbWluaXN0cmF6aW9uZVwiOjAsXCJpZFV0ZW50ZUNoZUltcGVyc29uYVwiOlwiZi5ndXNlbGxhXCJ9In0=");
      //const fakeMittenteWithID = '{"mode":"MITTENTE","app":"procton","codiceAzienda":"105","guid":"0DDFEF4B-2A96-EAD1-343C-99542438EBF3","selectedContactsLists":{"MITTENTE":[{"address":{"descrizione":"2434523523453","mezzo":"Fax"},"contact":{"descrizione":"Alla grande","id":553644}}]}}'
      //const fakeMittenteWith = '{"mode":"MITTENTE","app":"procton","codiceAzienda":"105","guid":"EFCFD370-394F-E192-693E-717B62B99404","selectedContactsLists":{"MITTENTE":[{"address":{"descrizione":"macrom@yah.it","mezzo": ""},"contact":{"descrizione":"Davy Cocoricò","id":""}}]}}';
      const fakeMittenteEmpty =
        '{"mode":"MITTENTE","app":"procton","codiceAzienda":"105","guid":"30FF9326-7D7F-DC2C-8D24-036E37D1CBC7","selectedContactsLists":{"MITTENTE":[]}}';
      const fakeDestinatariEmptyProcton =
        '{"mode":"DESTINATARI","app":"procton","codiceAzienda":"100","guid":"2F6C4FE3-659D-7D33-6363-D4A90BE54B14","selectedContactsLists":{"A":[],"CC":[]}}';
      const fakeDestinatariEmpty =
        '{"mode":"DESTINATARI","app":"dete","codiceAzienda":"100","guid":"5D0060C5-5619-47CC-BC5A-E6F57F3119C3","selectedContactsLists":{"A":[],"CC":[]}}';
      const fakeGruppiDestinatariInterni =
        '{"mode":"DESTINATARI","app":"dete","codiceAzienda":"100","guid":"5D0060C5-5619-47CC-BC5A-E6F57F3119C3","selectedContactsLists":{"CC":[{"address":{"descrizione":"","tipo":"Babel","mezzo":"Babel","idUtenteInserenteDestinatario":"SCHPTR83H29B563K"},"contact":{"descrizione":"CONTROLLO DI GESTIONE E ADEMPIMENTI LEA","categoria":"STRUTTURA","id":0,"idVecchio":"","idEsterno":"1063071"},"estemporaneo":false},{"address":{"descrizione":"","tipo":"Babel","mezzo":"Babel","idUtenteInserenteDestinatario":"RLACST73P50A059F"},"contact":{"descrizione":"AFFARI GENERALI","categoria":"STRUTTURA","id":0,"idVecchio":"","idEsterno":"1063090"},"estemporaneo":false}],"A":[],"MITTENTE": []},"visualizationRequests":["filter_groups","destinatari_interni"]}';
      const fakeGruppiDestinatariInterniConEstemporaneoUndefined =
        '{"mode":"DESTINATARI","app":"dete","codiceAzienda":"100","guid":"5D0060C5-5619-47CC-BC5A-E6F57F3119C3","selectedContactsLists":{"CC":[{"address":{"descrizione":"","tipo":"Babel","mezzo":"Babel","idUtenteInserenteDestinatario":"SCHPTR83H29B563K"},"contact":{"descrizione":"CONTROLLO DI GESTIONE E ADEMPIMENTI LEA","categoria":"STRUTTURA","id":0,"idVecchio":"","idEsterno":"1063071"}},{"address":{"descrizione":"","tipo":"Babel","mezzo":"Babel","idUtenteInserenteDestinatario":"RLACST73P50A059F"},"contact":{"descrizione":"AFFARI GENERALI","categoria":"STRUTTURA","id":0,"idVecchio":"","idEsterno":"1063090"}}],"A":[],"MITTENTE": []},"visualizationRequests":["filter_groups","destinatari_interni"]}';
      //const fakeMittenteWithMail = '{"mode":"MITTENTE","app":"procton","codiceAzienda":"105","mail":"denegasit@pecs.ito","guid":"E6A8247D-4620-9609-754B-D390D73D497C"}';
      //const fakeDestinatari = '{"mode":"DESTINATARI","app":"procton","codiceAzienda":"105","guid":"4A668B29-9635-860D-726B-12AF29DB4ED5","selectedContactsLists":{"CC":[{"address":{"descrizione":"2434523523453","mezzo":"Fax"},"contact":{"descrizione":"Alla grande","id":553644}},{"address":{"descrizione":"cocorico@megatrans.it","mezzo":"Pec"},"contact":{"descrizione":"contatto con mail e telefono e indirizzo","id":553649}}],"A":[]}}'
      //const fakeDestinatariSenzaId2AddToRubrica = '{"mode":"DESTINATARI","app":"procton","codiceAzienda":"105","guid":"4A668B29-9635-860D-726B-12AF29DB4ED5","selectedContactsLists":{"CC":[{"address":{"descrizione":"2434523523453","mezzo":"Fax"},"contact":{"descrizione":"Alla grande","id":553644}},{"address":{"descrizione":"cocorico1@megatrans.it","mezzo":"Pec"},"contact":{"descrizione":"contatto1 con mail e telefono e indirizzo","id":""}},{"address":{"descrizione":"cocoric2o@megatrans.it","mezzo":"Email"},"contact":{"descrizione":"contatto 2con mail e telefono e indirizzo","id":""}},{"address":{"descrizione":"cocoric3o@megatrans.it","mezzo":"Pec"},"contact":{"descrizione":"contatto c3on mail e telefono e indirizzo","id":""},"addToRubrica":""},{"address":{"descrizione":"cocoric4o@megatrans.it","mezzo":"Email"},"contact":{"descrizione":"contatto4 con mail e telefono e indirizzo","id":""}},{"address":{"descrizione":"c5ocorico@megatrans.it","mezzo":"Pec"},"contact":{"descrizione":"contatto5 con mail e telefono e indirizzo","id":""},"addToRubrica":""}],"A":[]}}'
      //const fakeDestinatariSenzaId1 = '{"mode":"DESTINATARI","app":"procton","codiceAzienda":"105","guid":"4A668B29-9635-860D-726B-12AF29DB4ED5","selectedContactsLists":{"CC":[{"address":{"descrizione":"2434523523453","mezzo":"Fax"},"contact":{"descrizione":"Alla grande","id":553644}},{"address":{"descrizione":"cocorico1@megatrans.it","mezzo":"Pec"},"contact":{"descrizione":"contatto1 con mail e telefono e indirizzo","id":""}},{"address":{"descrizione":"cocoric2o@megatrans.it","mezzo":"Email"},"contact":{"descrizione":"contatto 2con mail e telefono e indirizzo","id":""}},{"address":{"descrizione":"cocoric3o@megatrans.it","mezzo":"Pec"},"contact":{"descrizione":"contatto c3on mail e telefono e indirizzo","id":""}},{"address":{"descrizione":"cocoric4o@megatrans.it","mezzo":"Email"},"contact":{"descrizione":"contatto4 con mail e telefono e indirizzo","id":""}},{"address":{"descrizione":"c5ocorico@megatrans.it","mezzo":"Pec"},"contact":{"descrizione":"contatto5 con mail e telefono e indirizzo","id":""}}],"A":[]}}'
      //const fakeMittentePec =
      // '{"mode":"MITTENTE","mail":"pippopiudipippobaudo@pec.it", "operation":"NEW_CONTACT","app":"procton","codiceAzienda":"105","guid":"0DDFEF4B-2A96-EAD1-343C-99542438EBF3","selectedContactsLists":{"MITTENTE":[]}}';
      const fakeMittentePec =
        '{"mode":"MITTENTE","app":"procton","codiceAzienda":"105","mail":"c.lazzarini@nextsw.it","guid":"8AAED270-25C0-9170-E4B0-92EE8ECAF532"}';
      //this._callerData = JSON.parse(fakeDestinatariEmpty); // deve rimanere COMMENT (conflict with PEC)
      //this.manageCallerApp(this._callerData.app); // deve rimanere COMMENT (conflict with PEC)
      // console.log("%c caller app, from custom-contact.service: ","background-color: blue;", this._callerApplication);
    }
    // console.log("%c callerData is: ","background-color:blue;", this._callerData);
    if (this._callerData && !this._callerData.selectedContactsLists) {
      this._callerData.selectedContactsLists = {
        A: [],
        CC: [],
        MITTENTE: [],
      };
    } else {
      // check for contacts estemporanei
      let estemporaneoMode = false;
      if (!!!this._callerData.selectedContactsLists["A"]) this._callerData.selectedContactsLists["A"] = [];
      if (!!!this._callerData.selectedContactsLists["CC"]) this._callerData.selectedContactsLists["CC"] = [];
      if (!!!this._callerData.selectedContactsLists["MITTENTE"]) this._callerData.selectedContactsLists["MITTENTE"] = [];

      this._callerData.selectedContactsLists["A"].forEach((c) => {
        if ((c.contact.id === null || c.contact.id === undefined || !!!c.contact.id) && (c.estemporaneo || c.estemporaneo === undefined)) {
          estemporaneoMode = true;
        }
        this.allSelectedContact.push(c);
      });
      this._callerData.selectedContactsLists["CC"].forEach((c) => {
        if ((c.contact.id === null || c.contact.id === undefined || !!!c.contact.id) && (c.estemporaneo || c.estemporaneo === undefined)) estemporaneoMode = true; //ho messo che venga fatto il controllo se il contatto è estemporaneo.. forse andrebbe fatto anche sugli altri casi
        this.allSelectedContact.push(c);
      });
      this._callerData.selectedContactsLists["MITTENTE"].forEach((c) => {
        if (c.contact.id === null || c.contact.id === undefined || !!!c.contact.id) estemporaneoMode = true;
        this.allSelectedContact.push(c);
      });
      if (estemporaneoMode) this.manageEstemporaneoMode(true);
    }

    //se voglio solo le strutture presenti nei gruppi popolo la variabile collaterale che li tiene salvati
    if (
      this._callerData.visualizationRequests?.includes(VisualizationRequest.DESTINATARI_INTERNI) &&
      this._callerData.visualizationRequests?.includes(VisualizationRequest.FILTER_GROUPS)
    ) {
      this.selectedContactsStrutturaLists = JSON.parse(JSON.stringify(this._callerData.selectedContactsLists));

      //le strutture destinatarie che arrivano da legacy non avranno popolate le aziende, inserisco quindi quella dell'utente loggato
      //provo a metterlo qua però devo però aspettare di avere l'azienda dall'utente loggato, quindi lo metto anche nel costruttore
      if (this.utenteUtilities) {
        const azienda = this.utenteUtilities.getUtente().aziendaLogin;
        this.selectedContactsStrutturaLists.A = this.selectedContactsStrutturaLists.A.map((c) => ({
          ...c,
          contact: {
            ...c.contact,
            idAziende: Array.isArray(c.contact.idAziende) ? c.contact.idAziende : [azienda.id],
          },
        }));
        this.selectedContactsStrutturaLists.CC = this.selectedContactsStrutturaLists.CC.map((c) => ({
          ...c,
          contact: {
            ...c.contact,
            idAziende: Array.isArray(c.contact.idAziende) ? c.contact.idAziende : [azienda.id],
          },
        }));
      }

      this._callerData.selectedContactsLists = {
        A: [],
        CC: [],
        MITTENTE: [],
      };
    }
    //console.log("%c callerData READY is: ","background-color:red;", this._callerData);
    return this._callerData.mode;
  }

  public openMergeContattiPopup() {
    this.manageShowPopupMergeContatti(true);
  }
  public closeMergeContattiPopup() {
    this.manageShowPopupMergeContatti(false);
  }

  public findFullContactDetailById(id: number) {}

  public createEstemporaneiContactsList(allSelectedContacts: SelectedContact[]): Contatto[] {
    return allSelectedContacts
      .filter((selectedContact: SelectedContact) => selectedContact.addToRubrica === true)
      .map((selectedContact: SelectedContact) => this.transfromEstemporaneoToContact(selectedContact));
  }

  private transfromEstemporaneoToContact(destinatarioEstemporaneo: SelectedContact): Contatto {
    const newFormValue: FormDestEstemporaneoValue = {
      address: destinatarioEstemporaneo.address.descrizione,
      description: destinatarioEstemporaneo.contact.descrizione,
      insert: destinatarioEstemporaneo.addToRubrica,
      type: destinatarioEstemporaneo.address.mezzo as TypeMezzo,
    };
    return this.createAndFillContactWithInitialFields(newFormValue);
  }

  /**
   *
   * @param formValue
   */
  private createAndFillContactWithInitialFields(formValue: FormDestEstemporaneoValue): Contatto {
    const c = new Contatto();
    c.id = null;
    c.descrizione = formValue.description;
    c.tipo = TipoContatto.PERSONA_FISICA;
    c.partitaIva = null;
    c.categoria = CategoriaContatto.ESTERNO;
    c.nome = formValue.description;
    c.cognome = formValue.description;
    c.codiceFiscale = "";
    c.ragioneSociale = "";
    c.riservato = false;
    c.protocontatto = true;
    c.idUtenteCreazione = { id: this.utenteUtilities.getUtente().id } as Utente;
    c.idPersonaCreazione = {
      id: this.utenteUtilities.getUtente().idPersona.id,
    } as Persona;
    c.provenienza = "rubrica";
    c.modificabile = true;
    c.daVerificare = true;
    c.eliminato = false;
    c.idAziende = this.utenteUtilities.getUtente().aziendeAttive.map((azienda) => azienda.id);
    c.telefonoList = [];
    c.emailList = [];
    c.indirizziList = [];
    switch (formValue.type) {
      // case TypeMezzo.Tel:
      //   c.telefonoList.push(this.createTel(formValue));
      // break;
      case TypeMezzo.Fax:
      case TypeMezzo.Tel:
        c.telefonoList.push(this.createFax(formValue));
        break;
      case TypeMezzo.Email:
        c.emailList.push(this.createEmail(formValue));
        break;
      case TypeMezzo.Pec:
        c.emailList.push(this.createEmailPec(formValue));
        break;
      case TypeMezzo.PostaOrdinaria:
      case TypeMezzo.Racc:
      case TypeMezzo.RaccAR:
      case TypeMezzo.POrdin:
      case TypeMezzo.Amano:
      case TypeMezzo.Babel:
      case TypeMezzo.Corriere:
      case TypeMezzo.Postaordinaria:
      case TypeMezzo.Vario:
      case TypeMezzo.PortaleWeb:
        c.indirizziList.push(this.createIndirizzoFisico(formValue));
        break;
      default:
        console.log("formValue.type ? non c'e'", formValue.type);
        break;
    }
    return c;
  }

  createEmail(formValue: FormDestEstemporaneoValue): Email {
    const newEmail = new Email();
    newEmail.descrizione = newEmail.email = formValue.address as string;
    newEmail.pec = false;
    newEmail.principale = true;
    newEmail.provenienza = "rubrica";
    newEmail.tipo = TipoDettaglio.EMAIL;
    newEmail.idDettaglioContatto = {
      descrizione: formValue.address,
      principale: true,
      tipo: TipoDettaglio.EMAIL,
      eliminato: false,
    } as DettaglioContatto;

    return newEmail;
  }

  createEmailPec(formValue: FormDestEstemporaneoValue): Email {
    const newEmailPec = new Email();
    newEmailPec.descrizione = newEmailPec.email = formValue.address as string;
    newEmailPec.pec = true;
    newEmailPec.principale = true;
    newEmailPec.provenienza = "rubrica";
    newEmailPec.tipo = TipoDettaglio.EMAIL;
    newEmailPec.idDettaglioContatto = {
      descrizione: formValue.address,
      principale: true,
      tipo: TipoDettaglio.EMAIL,
      eliminato: false,
    } as DettaglioContatto;
    return newEmailPec;
  }

  createFax(formValue: FormDestEstemporaneoValue): Telefono {
    const newFax = new Telefono();
    newFax.descrizione = formValue.address as string;
    newFax.fax = true;
    newFax.numero = formValue.address as string;
    newFax.principale = true;
    newFax.provenienza = "rubrica";
    newFax.tipo = TipoDettaglio.TELEFONO;
    newFax.idDettaglioContatto = {
      descrizione: formValue.address,
      principale: true,
      tipo: TipoDettaglio.TELEFONO,
      eliminato: false,
    } as DettaglioContatto;
    return newFax;
  }

  createIndirizzoFisico(formValue: FormDestEstemporaneoValue): Indirizzo {
    const newIndirizzo = new Indirizzo();
    newIndirizzo.principale = true;
    newIndirizzo.provenienza = "rubrica";
    newIndirizzo.tipo = TipoDettaglio.INDIRIZZO_FISICO;
    newIndirizzo.via = formValue.address as string;
    newIndirizzo.idDettaglioContatto = {
      descrizione: formValue.address,
      principale: true,
      tipo: TipoDettaglio.INDIRIZZO_FISICO,
      eliminato: false,
    } as DettaglioContatto;
    return newIndirizzo;
  }

  createSelectedContactEstemporaneo(formValue: FormDestEstemporaneoValue, tipoDettaglio: TipoDettaglio): SelectedContact {
    const newContact = new Contatto();
    newContact.descrizione = formValue.description;
    newContact.categoria = CategoriaContatto.ESTERNO;
    newContact.tipo = TipoContatto.PERSONA_FISICA;
    const newAddress = new DettaglioContatto();
    newAddress.descrizione = formValue.address as string;
    newAddress.mezzo = formValue.type;
    newAddress.tipo = tipoDettaglio;
    newAddress.principale = true;
    newAddress.eliminato = false;
    const newDestEstemp: SelectedContact = {
      contact: newContact,
      address: newAddress,
      estemporaneo: true,
      addToRubrica: formValue.insert,
      status: SelectedContactStatus.INITIAL,
    };

    return newDestEstemp;
  }

  createSelectedContactFromEmail(emailAddress: string): SelectedContact {
    const newContact = new Contatto();
    newContact.descrizione = emailAddress;
    newContact.categoria = CategoriaContatto.ESTERNO;
    newContact.tipo = TipoContatto.PERSONA_FISICA;
    const newAddress = new DettaglioContatto();
    newAddress.descrizione = emailAddress;
    newAddress.mezzo = "Email";
    newAddress.tipo = newAddress.mezzo.toUpperCase();
    newAddress.principale = true;
    newAddress.eliminato = false;
    const newDestSelectedContactEstemporaneo: SelectedContact = {
      contact: newContact,
      address: newAddress,
      estemporaneo: !!!newContact.id,
      addToRubrica: false,
      status: SelectedContactStatus.INITIAL,
    };

    return newDestSelectedContactEstemporaneo;
  }

  getDomicilioDigitaleContatto(idContatto: number): Observable<any> {
    const apiUrl = getInternautaUrl(BaseUrlType.Rubrica) + "/" + CUSTOM_SERVER_METHODS.getDomicilioDigitaleFromCF;
    if (idContatto) {
      const params: HttpParams = new HttpParams().set("idContatto", idContatto.toString());
      return this._http.get(apiUrl, { params: params }) as Observable<any>;
    }
    return null;
  }

  public getAndSaveDomicilioDigitale(idContatto: number): Observable<Email> {
    const apiUrl = getInternautaUrl(BaseUrlType.Rubrica) + "/" + CUSTOM_SERVER_METHODS.getAndSaveDomicilioDigitale;
    if (idContatto) {
      const params: HttpParams = new HttpParams().set("idContatto", idContatto.toString());
      return this._http.get(apiUrl, { params: params }) as Observable<any>;
    }
    return null;
  }

  /**
   * Questa funzione fa la chiamata che controlla l'esistenza del domicilio digitale dell'idContatto passato come parametro,
   * nel caso venga trovato e sia diverso dall'indirizzoEmailAttuale passato come parametro fa uscire un popup e l'utente dovrà scegliere si o no.
   * La risposta utente dovrà essere gestita all'interno di una funzione custom definita nella classe da cui si era chiamata la presente funzione.
   * La funzione custom deve deve poi essere passata come parametro a questa funzione
   * @param idContatto
   * @param indirizzoEmailAttuale //indirizzo che viene confrontato con l'eventuale domicilio digitale
   * @param confirmationService //il confirmationService definito nella classe da cui è richiamata questa funzione
   * @param confirmationKey //la key del confirmationService
   * @param responseDialogCustom  // la funzione custom che gestirà la risposta della popup, definita nella classe da cui viene richiamata questa funzione
   * @param obj //eventuale oggetto contenente cose utili che serviranno nella funzione custom
   */
  public checkAndAskSostituzioneConDomicilioDigitale(
    idContatto: number,
    indirizzoEmailAttuale: string,
    confirmationService: ConfirmationService,
    confirmationKey: string,
    responseDialogCustom: (emailDomicilioDigitale: Email, obj?: any) => void,
    obj?: any
  ): void {
    // se necessario inizializzo obj in modo che non crei problemi di nullpointer
    if (!obj) {
      obj = {};
    }
    this.getAndSaveDomicilioDigitale(idContatto).subscribe({
      next: (emailDomicilioDigitale: Email) => {
        if (emailDomicilioDigitale && emailDomicilioDigitale.email !== indirizzoEmailAttuale) {
          // faccio uscire la popup
          confirmationService.confirm({
            key: confirmationKey,
            message:
              "Per il contatto <b>" +
              indirizzoEmailAttuale +
              "</b> è disponibile il domicilio digitale. Vuoi selezionare il domicilio digitale al posto dell'indirizzo selezionato?",
            header: "Disponibilità domicilio digitale",
            icon: "pi pi-exclamation-triangle",
            accept: () => {
              responseDialogCustom(emailDomicilioDigitale, obj);
            },
            reject: () => {
              responseDialogCustom(null, obj);
            },
          });
        } else {
          responseDialogCustom(null, obj);
        }

        this.manageProgressBar({
          enable: false,
          caller: "LOADING_DOMICILIO_DIGITALE",
        } as ProgressBarEvent);
      },

      error: (err: any) => {
        this.manageProgressBar({
          enable: false,
          caller: "LOADING_DOMICILIO_DIGITALE",
        } as ProgressBarEvent);
      },
    });
  }

  /**
   *Torna la lista delle aziende che hanno il parametro RecuperaDomicilioDigitale attivo
   * @returns
   */
  public getIdAziendeConRecuperaDomicilioDigitaleInadAttivo(): number[] {
    if (this._idAziendeConRecuperaDomicilioDigitaleInadAttivo) {
      return this._idAziendeConRecuperaDomicilioDigitaleInadAttivo;
    }
    const idAziendeConRecuperaDomicilioDigitaleInadAttivo: number[] = [];
    this.subscriptions.push(
      this.configurazioneService
        .getParametriAziende("recuperaDomicilioDigitaleInad", null, null)
        .subscribe((parametriAziende: ParametroAziende[]) => {
          console.log("parametriAziende", parametriAziende);
          if (parametriAziende && parametriAziende.length > 0) {
            parametriAziende.forEach((p) => {
              if (JSON.parse(p.valore)) {
                idAziendeConRecuperaDomicilioDigitaleInadAttivo.push(...p.idAziende);
              }
            });
          }
        })
    );
    this._idAziendeConRecuperaDomicilioDigitaleInadAttivo = idAziendeConRecuperaDomicilioDigitaleInadAttivo;
    return idAziendeConRecuperaDomicilioDigitaleInadAttivo;
  }
}
export interface ProgressBarEvent {
  enable: boolean;
  caller: string;
}

export interface SelectedContact {
  contact: Contatto;
  address: DettaglioContatto;
  addToRubrica?: boolean | null | undefined;
  estemporaneo: boolean;
  status: SelectedContactStatus;
  contieneErrori?: boolean;
  type?: SelectedContactType;
  //contactInde: any
}

export type SelectedContactLists = {
  [type in SelectedContactType]: SelectedContact[];
};

export interface ExternalAppData {
  mode: SelectionModes; // Destinatari/Mittente
  operation: SelectionOperation;
  app: Apps;
  guid: string;
  mail: string;
  codiceAzienda: string;
  selectedContactsLists: SelectedContactLists;
  estemporaneiToAddToRubrica: Contatto[];
  visualizationRequests: VisualizationRequest[];
}

export enum TypeMezzo {
  Email = "Email",
  Pec = "Pec",
  PostaOrdinaria = "Posta Ordinaria",
  Fax = "Fax",
  Racc = "Raccomandata",
  RaccAR = "Racc. A/R",
  POrdin = "P. Ordin.",
  Amano = "A mano",
  Babel = "Babel",
  Corriere = "Corriere",
  PortaleWeb = "Portale Web",
  Postaordinaria = "Posta ordinaria",
  //SpedizioneAnnullata = "Spedizione Annullata",
  Tel = "Tel",
  Vario = "Vario",
}

export interface AddressEstemporaneo {
  descrizione: string | number;
  mezzo: TypeMezzo;
  id: number | null | undefined;
}

export interface ContactEstemporaneo {
  descrizione: string;
  categoria: string;
  id: number | null | undefined;
}

export interface DestinatarioEstemporaneo {
  address: AddressEstemporaneo;
  contact: ContactEstemporaneo;
  estemporaneo: boolean;
  addToRubrica: boolean | undefined | null;
  status: SelectedContactStatus;
}

export interface FormDestEstemporaneoValue {
  address: string | number;
  description: string;
  insert: boolean;
  type: TypeMezzo;
}
