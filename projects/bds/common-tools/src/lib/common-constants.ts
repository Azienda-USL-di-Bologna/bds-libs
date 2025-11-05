export const LOCAL_IT = {
  firstDayOfWeek: 1,
  dayNames: ["Domenica", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"],
  dayNamesShort: ["Dom", "Lun", "Mar", "Mer", "Gio", "Ven", "Sab"],
  dayNamesMin: ["Do", "Lu", "Ma", "Me", "Gi", "Ve", "Sa"],
  monthNames: [
    "Gennaio",
    "Febbraio",
    "Marzo",
    "Aprile",
    "Maggio",
    "Giugno",
    "Luglio",
    "Agosto",
    "Settembre",
    "Ottobre",
    "Novembre",
    "Dicembre",
  ],
  monthNamesShort: ["Gen", "Feb", "Mar", "Apr", "Mag", "Giu", "Lug", "Ago", "Set", "Ott", "Nov", "Dic"],
  today: "Oggi",
  clear: "Svuota",
};
export const PRIMENG_ITA_TRANSALATION = {
  startsWith: "Inizia per",
  contains: "Contiene",
  notContains: "Non contiene",
  endsWith: "Finisce per",
  equals: "Uguale",
  notEquals: "Diverso",
  noFilter: "Nessun filtro",
  lt: "Minore di",
  lte: "Minore di o uguale a",
  gt: "Maggiore di",
  gte: "Maggiore di o uguale a",
  is: "É",
  isNot: "Non è",
  before: "Prima",
  after: "Dopo",
  dateIs: "La data è",
  dateIsNot: "La data non è",
  dateBefore: "La data è prima del",
  dateAfter: "La data è dopo il",
  clear: "Svuota",
  apply: "Applica",
  matchAll: "Uguale a tutti",
  matchAny: "Uguale a uno tra",
  addRule: "Aggiungi regola",
  removeRule: "Rimuovi regola",
  accept: "Sì",
  reject: "No",
  choose: "Scegli",
  upload: "Carica",
  cancel: "Svuota",
  dayNames: ["Domenica", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"],
  dayNamesShort: ["Dom", "Lun", "Mar", "Mer", "Gio", "Ven", "Sab"],
  dayNamesMin: ["Do", "Lu", "Ma", "Me", "Gi", "Ve", "Sa"],
  monthNames: [
    "Gennaio",
    "Febbraio",
    "Marzo",
    "Aprile",
    "Maggio",
    "Giugno",
    "Luglio",
    "Agosto",
    "Settembre",
    "Ottobre",
    "Novembre",
    "Dicembre",
  ],
  monthNamesShort: ["Gen", "Feb", "Mar", "Apr", "Mag", "Giu", "Lug", "Ago", "Set", "Ott", "Nov", "Dic"],
  /* "dateFormat": "mm/dd/yy", */
  today: "Oggi",
  weekHeader: "St",
  weak: "Debole",
  medium: "Medio",
  strong: "Forte",
  passwordPrompt: "Inserire password",
  emptyMessage: "Nessun risultato trovato",
  emptyFilterMessage: "Nessun risultato trovato",
};
// valore che passiamo come limit quando non vogliamo Limitare i risultati (visto che il server se non glielo passi limita a 20)
// il server limita comunque a 2000 anche se gli metto un numero più alto
export const NO_LIMIT: number = 2000;

export enum OrganigrammaMode {
  DETTAGLIO = "DETTAGLIO",
  RUBRICA = "RUBRICA",
  DESTINATARI = "DESTINATARI",
}

export const ADDITIONAL_DATA = {
  azienda: {},
  utente: {},
  struttura: {},
  utentestruttura: {
    filterCombo: "filterCombo",
  },
  strutturaunificata: {},
};

export const TIPO_OPERAZIONE = {
  fusione: "FUSIONE",
  replica: "REPLICA",
};

export const TIPI_OPERAZIONE: string[] = [TIPO_OPERAZIONE.fusione, TIPO_OPERAZIONE.replica];

export const STATI_STR_UNIFICATE = {
  Bozza: "Bozza",
  Corrente: "Corrente",
  Storico: "Storico",
  ByData: "ByData",
};

export const AFFERENZA_STRUTTURA = {
  DIRETTA: 1,
  FUNZIONALE: 3,
  UNIFICATA: 9,
  TEST: 7,
};

export enum Abilitazione {
  RESPONSABILE_UTENTE_STRUTTURA = "RESPONSABILE_UTENTE_STRUTTURA",
  DELEGATO_DI_RESPONSABILE_UTENTE_STRUTTURA = "DELEGATO_DI_RESPONSABILE_UTENTE_STRUTTURA",
  APPARTENENTE_A_POOL_DI_SEGRETERIA = "APPARTENENTE_A_POOL_DI_SEGRETERIA",
  APPARTENENTE_A_POOL_DI_ASSEGNAMENTO = "APPARTENENTE_A_POOL_DI_ASSEGNAMENTO",
}
