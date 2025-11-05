import { Injectable } from "@angular/core";

/**
 * This class provides a set of methods to manage filters for a table.
 * The immediateFiltering propery is used to decide if the filters should be applied immediately or should be stored for future application of it.
 */
@Injectable()
export class GenericFilterService {
  private _immediateFiltering: boolean = true;
  private _storedFilters: StoredFilters = {};
  private _scopeOfMethods: any;
  private _atLeastOneFilterToApply: boolean = false;

  public get immediateFiltering(): boolean {
    return this._immediateFiltering;
  }
  public set immediateFiltering(immediateFiltering: boolean) {
    this._immediateFiltering = immediateFiltering;
  }

  public get storedFilters(): StoredFilters {
    return this._storedFilters;
  }
  public set storedFilters(storedFilters: StoredFilters) {
    this._storedFilters = storedFilters;
  }

  public get scopeOfMethods(): any {
    return this._scopeOfMethods;
  }
  public set scopeOfMethods(scopeOfMethods: any) {
    this._scopeOfMethods = scopeOfMethods;
  }

  public get atLeastOneFilterToApply(): boolean {
    return this._atLeastOneFilterToApply;
  }
  public set atLeastOneFilterToApply(atLeastOneFilterToApply: boolean) {
    this._atLeastOneFilterToApply = atLeastOneFilterToApply;
  }

  /**
   * Builds and adds a new filter GenericFilter to the list of filters.
   *
   * @param field - The field to filter on.
   * @param filterMethod - The filter method to apply.
   * @param args - The arguments to pass to the filter method.
   */
  public buildAndAddFilter(field: string, filterMethod: (...args: any[]) => any, hasFilterToApply: boolean, ...args: any[]) {
    console.log("this", this);
    this.addFilter({
      field: field,
      filterMethod: filterMethod,
      hasFilterToApply: hasFilterToApply,
      argsFilterMethod: args,
    });
  }

  /**
   * Adds a new filter to the list of active filters.
   * If `immediateFiltering` is true, the filter is applied immediately.
   * Otherwise, the filter is stored for later application.
   *
   * @param filter The filter to add.
   */
  public addFilter(filter: GenericFilter) {
    this.storeFilter(filter);
    if (this.immediateFiltering) {
      this.applyFilter(filter);
    } else {
      this.atLeastOneFilterToApply = true;
    }
  }

  /**
   * Applies the provided filter.
   *
   * @param filter - The filter to apply.
   */
  public applyFilter(filter: GenericFilter) {
    console.log("this", this);
    if (filter) {
      const filterMethod = filter.filterMethod;
      const argsFilterMethod = filter.argsFilterMethod;
      filterMethod.call(this.scopeOfMethods, ...argsFilterMethod);
      filter.hasFilterToApply = false;
    }
  }

  /**
   * Applies the provided filters.
   *
   */
  public applyStoredFilters(/* storedFilters: StoredFilters */) {
    console.log("this", this);
    for (const [key, value] of Object.entries(this.storedFilters)) {
      this.applyFilter(value);
    }
    this.atLeastOneFilterToApply = false;
  }

  /// Stores the provided GenericFilter object in the storedFilters map, using the filter's field property as the key.
  public storeFilter(filterToStore: GenericFilter) {
    this.storedFilters[filterToStore.field] = filterToStore;
  }
}

/**
 * Represents a generic filter that can be applied to a collection of data.
 * The `field` property specifies the field or property to filter on.
 * The `filterMethod` property is a function that performs the actual filtering logic.
 * The `argsFilterMethod` property is an array of arguments to pass to the `filterMethod` function.
 */
export interface GenericFilter {
  field: string;
  filterMethod: (...args: any[]) => any;
  hasFilterToApply: boolean;
  argsFilterMethod: any[];
}

/**
 * Represents a collection of generic filters, where the keys are field names and the values are the corresponding `GenericFilter` instances.
 */
export interface StoredFilters {
  [field: string]: GenericFilter;
}
