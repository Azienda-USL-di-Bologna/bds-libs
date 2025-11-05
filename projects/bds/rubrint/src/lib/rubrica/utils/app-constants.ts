import { Contatto } from "@bds/internauta-model";

export class FoundValue {
  constructor(
    public field: string,
    public value: string,
    public type: string,
    public distance: number,
    public trgm: number
  ) {}
}

export class SimilarityContact {
  public contattoCaricato: Contatto;
  constructor(
    public id: number,
    public descrizione: string,
    public categoria: string,
    public minDistance: number,
    public similarities: FoundValue[]
  ) {}
}

/**
 * CONTACT SELECTION STUFF
 */
export enum SelectedContactStatus {
  INITIAL = "INITIAL",
  INSERTED = "INSERTED",
  UPDATED = "UPDATED",
}

export enum SelectionModes {
  DESTINATARI = "DESTINATARI",
  MITTENTE = "MITTENTE",
  OFF = "OFF",
}

export enum SelectionOperation {
  NEW_CONTACT = "NEW_CONTACT",
}

export enum SelectedContactType {
  A = "A",
  CC = "CC",
  MITTENTE = "MITTENTE",
}

export enum Apps {
  PICO = "procton",
  DETE = "dete",
  DELI = "deli",
  PEC = "pec",
  RUBRICACSV = "rubricaCSV",
  NONE = "none",
}

export enum VisualizationRequest {
  FILTER_GROUPS = "filter_groups",
  DESTINATARI_INTERNI = "destinatari_interni"
}
