export interface NextSdrEntity {
  nextSdrDateInformation?: NextSDRDateInformation;
}

export enum NextSDRDateTypes {
  ZonedDateTime = "ZonedDateTime",
  LocalDateTime = "LocalDateTime",
  LocalDate = "LocalDate",
}

export interface NextSDRDateInformation {
  [key: string]: NextSDRDateTypes;
}

export class ForeignKey {
  id: number;
  targetEntity: string;
  url: string;
}

export interface NextSdrProjection {
  [key: string]: string;
}

export interface NextSdrEntityConfiguration {
  path: string;
  standardProjections: NextSdrProjection;
  customProjections: NextSdrProjection;
  collectionResourceRel: string;
  keyName: string;
}

export interface EntitiesConfiguration {
  [key: string]: NextSdrEntityConfiguration;
}

export class BatchOperation {
  operation: BatchOperationTypes;
  id: any;
  entityPath: string;
  entityBody: NextSdrEntity;
  additionalData: any;
  returnProjection: string;
  refreshSavedEntity?: boolean;
}

export enum BatchOperationTypes {
  INSERT = "INSERT",
  UPDATE = "UPDATE",
  DELETE = "DELETE",
}

/**
 * La risposta di SpringDate Rest
 */
export interface RestPagedResult {
  page: RestPage;
  results: any[];
}

/**
 * Le informazioni di paginazione di spring data rest
 */
export interface RestPage {
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

/**
 * Funzione generica per estrarre una stringa da un oggetto
 */
export type ExtractFromObject = (object: any) => string;
