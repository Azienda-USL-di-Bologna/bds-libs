import { Component, OnInit, OnDestroy, Input, EventEmitter, Output, PipeTransform } from "@angular/core";
import { CustomContactService } from "../services/custom-contact.service";
import {
  CategoriaContatto,
  Contatto,
  ProvenienzaContattoEnum,
  ENTITIES_STRUCTURE,
  UtenteStruttura,
  TipoContatto,
} from "@bds/internauta-model";
import { SimilarityContact, SelectionModes, Apps, FoundValue } from "../utils/app-constants";
import { FiltersAndSorts, FilterDefinition, FILTER_TYPES, ForeignKey } from "@bds/next-sdr";
import { TitleCasePipe } from "@angular/common";

@Component({
  selector: "lib-contact-detail-disabled",
  templateUrl: "./contact-detail-disabled.component.html",
  styleUrls: ["./contact-detail-disabled.component.scss"],
  standalone: false,
})
export class ContactDetailDisabledComponent implements OnInit, OnDestroy {
  public contatto: Contatto;
  public provenienzaContattoEnum = ProvenienzaContattoEnum;
  public categoriaContattoEnum = CategoriaContatto;
  public tipoContattoEnum = TipoContatto;
  public selectionModesEnum = SelectionModes;
  public callerApp: Apps = Apps.NONE;

  @Input() contactId: number;
  @Input() categoria: string;
  @Input() contactInjection: Contatto;
  @Input() public similarities: Array<FoundValue>;
  @Output() ejectedContatto = new EventEmitter<Contatto>();

  constructor(public customContactService: CustomContactService) {
    console.log("Constructor lib-contact-detail-disabled");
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

  public getValueFromEnum(key: string): string {
    return ProvenienzaContattoEnum[key];
  }

  loadConcatto() {
    const filtersAndSorts: FiltersAndSorts = new FiltersAndSorts();
    filtersAndSorts.addFilter(new FilterDefinition("id", FILTER_TYPES.not_string.equals, this.contactId));
    const projection = this.getRightProjection(this.categoria ? this.categoria : CategoriaContatto.ESTERNO);
    this.customContactService.getData(projection, filtersAndSorts, null, null).subscribe((res) => {
      this.contatto = res.results[0];
      if (this.categoria === CategoriaContatto.PERSONA) {
        this.contatto.idPersona.utenteList.forEach((u) => {
          u.utenteStrutturaList.sort((a, b) => {
            if (a.idDettaglioContatto?.principale) return -1;
            if (b.idDettaglioContatto?.principale) return 1;
            return 0;
          });
          u.utenteStrutturaList.forEach((us) => {
            /* Faccio questo perché così replico un modo di ottenere l'idStruttura a partire dal dettaglio. 
             Serve per la scelta dei destinatari. Un altro modo di farlo, più bello sarebbe cambiare la projection. 
             Il fatto è che la projection come è ora rispecchia anche le prokection per i contatti di categoria Esterno.
             Per questo nell'indecisione lascio così. 
             Inoltre questa projection a differenza di contatto->dettagliContattiList->utenteStruttura mi permette di 
             avere la distinzione delle varie appartenenze per azienda in modo immediato.
             inserisco l'id struttura sotto utenteStruttura.fk_idStruttura perché così il luogo dell'id sarà identico al 
             luogo dell'id quando la scelta del destinatario non avviene qui sul dettaglio ma direttamente dalla lista contatti. 
            */
            const utenteStruttura: UtenteStruttura = new UtenteStruttura();
            const fk_idStruttura: ForeignKey = new ForeignKey();
            fk_idStruttura.id = us.idStruttura.id;
            utenteStruttura.fk_idStruttura = fk_idStruttura;
            us.idDettaglioContatto.utenteStruttura = utenteStruttura;
          });
        });
      }
      if (this.contatto.riservato) console.log("LOADED", this.contatto);
      //  Se non mi è stato passato il contatto per iniezione,
      //  allora lo rimando a mio padre una volta caricato
      if (!this.contactInjection) this.ejectedContatto.emit(this.contatto);
    });
  }

  ciclaPermessiAndSettaDescrizioneDaMostrare() {
    this.contatto.permessiContatto.forEach((permesso) => {
      if (permesso.soggetto.table === "persone") {
        console.log();
      }
    });
  }

  ngOnInit() {
    console.log("ngOnInit lib-contact-detail-disabled");
    console.log("CONTACT ID", this.contactId);
    console.log("CONTACT INJECTION", this.contactInjection);
    console.log("SIMILARITIES", this.similarities);
    if (this.contactInjection) {
      this.contatto = this.contactInjection;
      console.log("INJECTED", this.contatto);
    } else {
      this.loadConcatto();
    }
  }

  public removeZoneFromTime(date: string): string {
    return date.replace(/\[\w+\/\w+\]$/, "");
  }

  // Questa viene richiamata dall'HTML per avere dati live: NON mettre log!!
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
    console.log("lib-contact-detail-disabled destroyed, goodbye");
  }
}
