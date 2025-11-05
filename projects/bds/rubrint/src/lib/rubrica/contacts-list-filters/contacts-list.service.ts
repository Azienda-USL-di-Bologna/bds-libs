import { Subscription, Observable, BehaviorSubject } from "rxjs";
import { Injectable } from "@angular/core";
import {
  Contatto,
  ContattoService,
  BaseUrls,
  BaseUrlType,
  ENTITIES_STRUCTURE,
  ContattoConDettaglioPrincipale,
} from "@bds/internauta-model";
import { BatchOperation, BatchOperationTypes } from "@bds/next-sdr";
import { MessageService } from "primeng/api";
import { CustomContactService, ProgressBarEvent } from "../services/custom-contact.service";
import { Router, ActivatedRoute, UrlTree, Params } from "@angular/router";
import { SelectionModes, Apps } from "../utils/app-constants";

@Injectable({
  providedIn: "root",
})
export class ContactListService {
  private subscriptions: Subscription[] = [];
  private selectionModeActive: SelectionModes = SelectionModes.OFF;
  private callerApp: Apps = Apps.NONE;

  public contacts: Contatto[] = [];
  public selectedContacts: Contatto[] = [];

  private _createdOrEditedContactLoaded = new BehaviorSubject<Contatto>(null);
  private _previousUrlFromContactReadOnly = new BehaviorSubject<string>(null);
  private _changeFilterOnFilterBarAndLoadData = new BehaviorSubject<boolean>(false);

  /******************************************************************
   * GETTER DEGLI OBSERVABLE
   */
  public get createdOrEditedContactLoadedFromContactReadOnlyComponent$(): Observable<Contatto> {
    return this._createdOrEditedContactLoaded.asObservable();
  }

  public get urlFromOtherComponents$(): Observable<string> {
    return this._previousUrlFromContactReadOnly.asObservable();
  }

  public get changeFilterOnFilterBarAndLoadData$(): Observable<boolean> {
    return this._changeFilterOnFilterBarAndLoadData.asObservable();
  }

  /******************************************************************
   * SETTER DEGLI OBSERVABLE
   */
  public broadcastCreatedOrEditedContactFromContactReadOnlyComponent(createdOrEditedContact: Contatto) {
    this._createdOrEditedContactLoaded.next(createdOrEditedContact);
  }
  public broadcastUrlFromOtherComponents(url: string) {
    this._previousUrlFromContactReadOnly.next(url);
  }
  public broadcastChangeFilterOnFilterBarAndLoadData(status: boolean) {
    this._changeFilterOnFilterBarAndLoadData.next(status);
  }

  constructor(
    private contatctService: ContattoService,
    private messageService: MessageService,
    private customContactService: CustomContactService,
    private router: Router
  ) {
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
  }

  /**
   * Cancella logicamente i contatti selezionati
   */
  public deleteContacts() {
    setTimeout(() => {}, 0);

    if (this.selectedContacts.length > 0) {
      const batchOperation: BatchOperation[] = [];
      this.selectedContacts.forEach((c) => {
        batchOperation.push({
          id: c.id,
          operation: BatchOperationTypes.UPDATE,
          entityPath: BaseUrls.get(BaseUrlType.Rubrica) + "/" + ENTITIES_STRUCTURE.rubrica.contatto.path,
          entityBody: { eliminato: true, version: c.version } as Contatto,
          additionalData: null,
          returnProjection: null,
        });
      });
      this.customContactService.manageProgressBar({ enable: true, caller: "DELETE_CONTACTS" } as ProgressBarEvent);
      this.contatctService.batchHttpCall(batchOperation).subscribe(() => {
        this.customContactService.manageProgressBar({ enable: false, caller: "DELETE_CONTACTS" } as ProgressBarEvent);
        this.messageService.add({ severity: "success", summary: "Successo", detail: `Eliminazione effettuata con successo.` });
        this.contacts = this.contacts.filter((i) => this.selectedContacts.indexOf(i) < 0);
        this.selectedContacts.length = 0;
        this.customContactService.manageContactsSelection(this.selectedContacts);
        let route: UrlTree = null;
        let qParams: Params = null;
        if (this.callerApp === Apps.PEC) {
          route = this.router.createUrlTree(["", { outlets: { rubricaPopup: "rubrica" } }], {
            queryParams: {
              mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal",
              from: "pec",
            },
          });
        } else {
          route = this.router.createUrlTree(["rubrica"], {
            queryParams: {
              mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal",
              from: this.callerApp,
            },
          });
        }
        // this.router.navigate(["list-tart"],
        //   {
        //     relativeTo: route,
        //     queryParams: {
        //       mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal",
        //       from: this.callerApp
        //     }
        //   });

        /* 
        // questo pezzzo non funziona più dopo l'aggiornamento di angular: 
        // non si può usare queryParams perché non è una proprietà del tipo NavigationBehaviorOptions
        // che è il tipo che si aspetta come secondo parametro.
        this.router.navigateByUrl(route,
          {
            queryParams: {
              mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal",
              from: this.callerApp
            }
          }
        );

         */

        this.router.navigateByUrl(route);
      });
    }
  }

  public restoreContacts() {
    setTimeout(() => {}, 0);
    if (this.selectedContacts.length > 0) {
      const batchOperation: BatchOperation[] = [];
      this.selectedContacts.forEach((c) => {
        batchOperation.push({
          id: c.id,
          operation: BatchOperationTypes.UPDATE,
          entityPath: BaseUrls.get(BaseUrlType.Rubrica) + "/" + ENTITIES_STRUCTURE.rubrica.contatto.path,
          entityBody: { eliminato: false, version: c.version } as Contatto,
          additionalData: null,
          returnProjection: null,
        });
      });
      this.customContactService.manageProgressBar({ enable: true, caller: "RESTORE_CONTACTS" } as ProgressBarEvent);
      this.contatctService.batchHttpCall(batchOperation).subscribe(() => {
        this.customContactService.manageProgressBar({ enable: false, caller: "RESTORE_CONTACTS" } as ProgressBarEvent);
        this.messageService.add({ severity: "success", summary: "Successo", detail: `Ripristino effettuato con successo.` });
        this.contacts = this.contacts.filter((i) => this.selectedContacts.indexOf(i) < 0);
        this.selectedContacts.length = 0;
        this.customContactService.manageContactsSelection(this.selectedContacts);
        let route: UrlTree = null;
        if (this.callerApp === Apps.PEC) {
          route = this.router.createUrlTree(["", { outlets: { rubricaPopup: "rubrica" } }], {
            queryParams: {
              mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal",
              from: "pec",
            },
          });
        } else {
          route = this.router.createUrlTree(["rubrica"], {
            queryParams: {
              mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal",
              from: this.callerApp,
            },
          });
        }

        /*
        // questo pezzzo non funziona più dopo l'aggiornamento di angular: 
        // non si può usare queryParams perché non è una proprietà del tipo NavigationBehaviorOptions
        // che è il tipo che si aspetta come secondo parametro.
        this.router.navigateByUrl(route,
          {
            queryParams: {
              mode: this.selectionModeActive !== SelectionModes.OFF ? "selection" : "normal",
              from: this.callerApp
            }
          }
        );
      */
        this.router.navigateByUrl(route);
      });
    }
  }

  /**
   * Ritorna true se i messaggi attualmente selezionati sono eliminabili
   */
  public isDeleteActive(): boolean {
    if (this.selectedContacts && this.selectedContacts.length > 0) {
      if (!this.selectedContacts.some((c) => c.modificabile === false)) {
        return true;
      }
    }
    return false;
  }

  /**
   *
   * @param contact
   * @param contactList
   */
  public checkifContactIsIntoList(contact: Contatto, contactList: Contatto[]): boolean {
    let indexOfContact = -1;
    if (contact && contact.id && contactList && contactList.length > 1) {
      indexOfContact = contactList.map((c) => c.id).indexOf(contact.id);
    }
    return indexOfContact > -1;
  }

  /**
   * find index where to insert in list
   * @param contact
   * @param contactList
   */
  public searchWhereToInsert(contact: Contatto, contactList: Contatto[]): number {
    let indexWhereToInsert = -1;
    if (contact && contact.id && contactList && contactList.length > 1) {
      indexWhereToInsert = contactList
        .map((c) => c.descrizione.substring(0, 1).toLowerCase())
        .indexOf(contact.descrizione.substring(0, 1).toLowerCase());
    }
    return indexWhereToInsert;
  }

  /**
   * scroll element into view
   * @param contact
   */
  public scrollContactIntoView(contact: Contatto) {
    if (contact && contact.id) {
      requestAnimationFrame(() => {
        const el: HTMLElement = document.getElementById(String(contact.id));
        const scrollIntoViewOptions: ScrollIntoViewOptions = { behavior: "smooth", block: "start", inline: "nearest" };
        if (el) {
          el.scrollIntoView(scrollIntoViewOptions);
        }
      });
    }
  }

  /**
   * check if SEGMENT is included into the URL
   * @param url
   * @param segment
   */
  public checkTheUrlIfIncludesRoute(url: string, segment: string): boolean {
    if (!!url && !!segment) {
      return url.indexOf(segment) > -1;
    } else {
      return false;
    }
  }

  /**
   *
   * @param contact
   * @param contactList
   */
  public checkAndInsertContactInTheList(contact: Contatto, contactList: Contatto[]) {
    if (contact && contact.id && contactList && contactList.length > 0) {
      if (!this.checkifContactIsIntoList(contact, contactList)) {
        const indexWhereToInsert = this.searchWhereToInsert(contact, contactList);
        if (indexWhereToInsert > 0) {
          this.contacts.splice(indexWhereToInsert, 0);
        } else {
          this.contacts.unshift(contact);
        }
        this.selectedContacts = [contact];
      }
    }
  }
}
