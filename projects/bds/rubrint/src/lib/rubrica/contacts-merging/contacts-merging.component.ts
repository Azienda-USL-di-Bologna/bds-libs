import { Component, OnInit, OnDestroy } from "@angular/core";
import { CustomContactService } from "../services/custom-contact.service";
import { Subscription } from "rxjs";
import { ContattoService, ENTITIES_STRUCTURE, Contatto } from "@bds/internauta-model";
import { FiltersAndSorts, FilterDefinition, FILTER_TYPES } from "@bds/next-sdr";
import { FoundValue } from "../utils/app-constants";

@Component({
    selector: "lib-contacts-merging",
    templateUrl: "./contacts-merging.component.html",
    styleUrls: ["./contacts-merging.component.scss"],
    standalone: false
})
export class ContactsMergingComponent implements OnInit, OnDestroy {
  private subscriptions: Subscription[] = [];
  public originalConctactId: number = null;
  public originalConctactCategory: string = null;
  public similarConctactId: number = null;
  public similarConctactCategory: string = null;
  public contactSimilarities: Array<FoundValue> = null;
  public contattoOriginale: Contatto = null;
  public contattoSimile: Contatto = null;
  public displayLoadingProgress: boolean = false;

  constructor(private customContactService: CustomContactService) {
    console.log("constructor lib-contacts-merging");
    this.subscriptions.push(
      // sottosriviamo modifiche  contatto originale
      this.customContactService.originalContactToMergeId.subscribe((contactId: number) => {
        console.log("RICEVUTO ORIGIAL CONTACT", contactId);
        this.originalConctactId = contactId;
      })
    );
    this.subscriptions.push(
      this.customContactService.originalContactToMergeCategory.subscribe((categoria: string) => {
        console.log("RICEVUTO ORIGIAL CONTACT CATEGORY", categoria);
        this.originalConctactCategory = categoria;
      })
    );
    this.subscriptions.push(
      // sottosriviamo modifiche  contatto simile
      this.customContactService.similarContactToMergeId.subscribe((contactId: number) => {
        console.log("RICEVUTO SIMILAR CONTACT", contactId);
        this.similarConctactId = contactId;
      })
    );
    this.subscriptions.push(
      this.customContactService.originalContactToMergeCategory.subscribe((categoria: string) => {
        console.log("RICEVUTO SIMILAR CONTACT CATEGORY", categoria);
        this.similarConctactCategory = categoria;
      })
    );
    this.subscriptions.push(
      // sottosriviamo modifiche  contatto simile
      this.customContactService.contactSimilarities.subscribe((similarities: Array<FoundValue>) => {
        console.log("RICEVUTO SIMILARITIES", similarities);
        this.contactSimilarities = similarities;
      })
    );
  }

  ngOnInit() {
    console.log("ngOnInit lib-contacts-merging");
    this.displayLoadingProgress = true;
  }

  onEjectedContatto(ejectedContact: Contatto) {
    console.log("EJECTED", ejectedContact);

    if (ejectedContact.id === this.originalConctactId) {
      console.log("ej original");
      this.contattoOriginale = ejectedContact;
    } else {
      console.log("ej similar");
      this.contattoSimile = ejectedContact;
    }
  }

  onDataLoaded(dataLoaded: boolean) {
    console.log("Merging details loaded", dataLoaded);
    this.displayLoadingProgress = false;
  }

  ngOnDestroy(): void {
    this.customContactService.manageShowPopupMergeContatti(false);
    this.subscriptions.forEach((subscription) => {
      subscription.unsubscribe();
    });
    this.subscriptions = [];
    console.log("lib-contacts-merging destroyed, goodbye");
  }
}
