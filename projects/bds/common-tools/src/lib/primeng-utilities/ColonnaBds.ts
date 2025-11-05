export interface ColonnaBds {
  field: string;
  header: string;
  filterField: string;
  sortField?: string | string[];
  autoSortingField?: string;
  style: any;
  headerClass: string[];
  filterClass: string[];
  bodyClass: string[];
  fieldType: any;
  filterMatchMode: string;
  useFilterMatchMode: boolean;
  default: boolean;
  additionalData?: any;
  selectionDisabled?: boolean;
}
