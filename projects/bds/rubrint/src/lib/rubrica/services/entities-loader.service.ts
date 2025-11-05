import { Injectable } from "@angular/core";
import { FiltersAndSorts, FilterDefinition, FILTER_TYPES, NextSDREntityProvider } from "@bds/next-sdr";
import { Router } from "@angular/router";
import { ConfigurazioneService, StrutturaService, PersonaService, CategoriaContatto, Azienda } from "@bds/internauta-model";

@Injectable({
  providedIn: "root",
})
export class EntitiesLoaderService {
  private categoriaContattoEnum = CategoriaContatto;
  private projectionPersona: string = "PersonaPlainWithEntitaExpandedCustom";
  private projectionStruttura: string = "StrutturaPlainWithEntitaExpandedCustom";

  constructor(
    private router: Router,
    private configurazioneService: ConfigurazioneService,
    private strutturaService: StrutturaService,
    private personaService: PersonaService
  ) {
    // body del constructor...
  }

  private addFilterAziendeUtente(filterAndSortParam: FiltersAndSorts, aziende: Azienda[]) {
    aziende.forEach((azienda) => {
      filterAndSortParam.addFilter(new FilterDefinition("utenteList.idAzienda.id", FILTER_TYPES.not_string.equals, azienda.id));
    });
  }
  private addFilterAziendeStruttura(filterAndSortParam: FiltersAndSorts, aziende: Azienda[]) {
    aziende.forEach((azienda) => {
      filterAndSortParam.addFilter(new FilterDefinition("idAzienda.id", FILTER_TYPES.not_string.equals, azienda.id));
    });
  }

  private addPrimaryKeyIdFilter(filterAndSortParam: FiltersAndSorts, id: number) {
    filterAndSortParam.addFilter(new FilterDefinition("id", FILTER_TYPES.not_string.equals, id));
  }

  private getData(service: NextSDREntityProvider, projection: string, filtersAndSorts: FiltersAndSorts) {
    return new Promise((resolve, reject) => {
      service.getData(projection, filtersAndSorts).subscribe(
        (data) => {
          resolve(data);
        },
        (err) => {
          reject(err);
        }
      );
    });
  }

  public getEntityByIdAndTable(id: number, table: string) {
    let valToReturn = null;
    if (table === EntityTables.STRUTTURE) {
      valToReturn = this.getStrutturaById(id);
    } else if (table === EntityTables.PERSONE) {
      valToReturn = this.getPersonaById(id);
    } else if (table === EntityTables.UTENTI) {
      //TODO
    } else if (table === EntityTables.PEC) {
      //TODO
    } else if (table === EntityTables.CONTATTI) {
      //TODO
    }
    return valToReturn;
  }

  public getPersonaById(id: number) {
    const filtersAndSortsPersona: FiltersAndSorts = new FiltersAndSorts();
    this.addPrimaryKeyIdFilter(filtersAndSortsPersona, id);
    return this.getData(this.personaService, this.projectionPersona, filtersAndSortsPersona);
  }

  public getStrutturaById(id: number) {
    const filtersAndSortsStruttura: FiltersAndSorts = new FiltersAndSorts();
    this.addPrimaryKeyIdFilter(filtersAndSortsStruttura, id);
    return this.getData(this.strutturaService, this.projectionStruttura, filtersAndSortsStruttura);
  }

  public personeLookUp(query: string, aziende: Azienda[]) {
    const filtersAndSortsPersona: FiltersAndSorts = new FiltersAndSorts();
    filtersAndSortsPersona.addFilter(new FilterDefinition("descrizione", FILTER_TYPES.string.containsIgnoreCase, query));
    filtersAndSortsPersona.addFilter(new FilterDefinition("attiva", FILTER_TYPES.not_string.equals, true));
    filtersAndSortsPersona.addFilter(new FilterDefinition("utenteList.attivo", FILTER_TYPES.not_string.equals, true));
    if (aziende) {
      this.addFilterAziendeUtente(filtersAndSortsPersona, aziende);
    }

    return this.getData(this.personaService, this.projectionPersona, filtersAndSortsPersona);
  }

  public struttureLookUp(query: string, aziende: Azienda[]) {
    const filtersAndSortsStruttura: FiltersAndSorts = new FiltersAndSorts();

    filtersAndSortsStruttura.addFilter(new FilterDefinition("nome", FILTER_TYPES.string.containsIgnoreCase, query));

    filtersAndSortsStruttura.addFilter(new FilterDefinition("attiva", FILTER_TYPES.not_string.equals, true));

    if (aziende) {
      this.addFilterAziendeStruttura(filtersAndSortsStruttura, aziende);
    }
    console.log("filtersAndSortsStruttura", filtersAndSortsStruttura);
    return this.getData(this.strutturaService, this.projectionStruttura, filtersAndSortsStruttura);
  }
}
export enum EntityTables {
  PEC = "pec",
  STRUTTURE = "strutture",
  UTENTI = "utenti",
  PERSONE = "persone",
  CONTATTI = "contatti",
}
