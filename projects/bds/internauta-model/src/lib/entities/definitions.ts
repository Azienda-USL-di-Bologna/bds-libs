import { EntitiesConfiguration } from "@bds/next-sdr";

export const CUSTOM_SERVER_METHODS = {
  // baborg
  struttureAntenate: "struttureAntenate",
  downloadJnJClientSetup: "downloadJnJClientSetup",
  downloadCSVModel: "downloadCSVModel",
  getSimilarities: "getSimilarities",
  sendSelectedContactsToExternalApp: "sendSelectedContactsToExternalApp",
  salvaGruppo: "salvaGruppo",
  getDomicilioDigitaleFromCF: "getDomicilioDigitaleFromCF",
  getAndSaveDomicilioDigitale: "getAndSaveDomicilioDigitale",
  // scripta
  getDocDocByIdDocSorgente: "getDocDocByIdDocSorgente",
  getDocDocByIdDocDestinazione: "getDocDocByIdDocDestinazione",
  getMonitoraggioByIdDoc: "getMonitoraggioByIdDoc",
  isMonitoratoByGuid: "isMonitoratoByGuid",
  createRS: "createRS",
};

export const KRINT_TIPO_OGGETTO = {
  PEC: "PEC",
  PEC_MESSAGE: "PEC_MESSAGE",
  PEC_DRAFT: "PEC_DRAFT",
  BABORG_PEC: "BABORG_PEC",
  SHPECK_MESSAGE: "SHPECK_MESSAGE",
  SHPECK_DRAFT: "SHPECK_DRAFT",
  SHPECK_FOLDER: "SHPECK_FOLDER",
  SHPECK_TAG: "SHPECK_TAG",
  SHPECK_OUTBOX: "SHPECK_OUTBOX",
  RUBRICA_CONTATTO: "RUBRICA_CONTATTO",
  RUBRICA_DETTAGLIO_CONTATTO: "RUBRICA_DETTAGLIO_CONTATTO",
  RUBRICA_GRUPPO: "RUBRICA_GRUPPO",
  RUBRICA_GRUPPO_CONTATTO: "RUBRICA_GRUPPO_CONTATTO",
  BABORG_UFFICIO: "BABORG_UFFICIO",
  BABORG_ATTRIBUTI_STRUTTURA: "BABORG_ATTRIBUTI_STRUTTURA",
  BABORG_UTENTE_STRUTTURA: "BABORG_UTENTE_STRUTTURA",
  BABORG_STRUTTURA: "BABORG_STRUTTURA",
  BABORG_TIPOLOGIA_STRUTTURA: "BABORG_TIPOLOGIA_STRUTTURA",
  BABORG_PERSONA: "BABORG_PERSONA",
  SCRIPTA_ARCHIVIO: "SCRIPTA_ARCHIVIO",
  SCRIPTA_ATTORE_ARCHIVIO: "SCRIPTA_ATTORE_ARCHIVIO",
  SCRIPTA_ARCHIVIO_DOC: "SCRIPTA_ARCHIVIO_DOC",
  SCRIPTA_DOC: "SCRIPTA_DOC",
  TITOLARIO_TITOLO: "TITOLARIO_TITOLO",
  TITOLARIO_ALBERO: "TITOLARIO_ALBERO",
};

export const CODICI_AZIENDA = {
  AUSLBO: "105",
  IOR: "960",
  AUSLPR: "102",
  AUSLFE: "109",
  AOSPBO: "908",
  AOSPFE: "909",
  AUSLIM: "106",
  AOSPPR: "902",
  AOVR: "050109", // azienda e codice regione
  AZERO: "100",
  COORD: "111",
  ARPALUMBRIA: "999",
};

export const AZIENDA_CORRENTE = "AZIENDA_CORRENTE";

export const CODICI_RUOLO = {
  UG: "UG", // aziendale
  MOS: "MOS", // aziendale
  OS: "OS", // aziendale
  CA: "CA", // aziendale
  SD: "SD", // interaziendale
  RV: "RV", //aziendale
  IP: "IP", //aziendale
  AG: "AG", //aziendale
};

export enum MODULI_RUOLO {
  GENERALE = "GENERALE",
  MATRINT = "MATRINT",
  POOLS = "POOLS",
}

export enum FluxPermission {
  REDIGE = "REDIGE",
  FIRMA = "FIRMA",
  DA = "DA",
  DS = "DS",
  DG = "DG",
  // aggiungere altri permessi di flusso all'occorrenza
}

export enum PecPermission {
  RISPONDE = "RISPONDE",
  LEGGE = "LEGGE",
  ELIMINA = "ELIMINA",
  SPEDISCE = "SPEDISCE",
  // aggiungere altri permessi di pec all'occorrenza
}

// export enum ParametriAzienda {
//   FIRMA_REMOTA_CONFIGURATION = "firmaRemotaConfiguration",
// }

export enum ParametriAziendaKey {
  GiorniPESenzaFascicolazioneSollecito = "giorniPESenzaFascicolazioneSollecito",
  MostraBottoneCercaNelTesto = "mostraBottoneCercaNelTesto",
  FonteRibaltone = "fonte_ribaltone",
  MongoAndMinIOActive = "mongoAndMinIOActive",
  RibaltaUfficiSegreteria = "ribaltaUfficiSegreteria",
  DichiarazioniFinaliSmartWorking = "dichiarazioniFinaliSmartWorking",
  LancioRibaltoneDaInterfaccia = "lancioRibaltoneDaInterfaccia",
  CentriDiGestioneSmartWorking = "centriDiGestioneSmartWorking",
  RaccoltaSemplice = "raccoltaSemplice",
  AbilitaFlussiInternauta = "abilitaFlussiInternauta",
  UsaNuoveFunzioniBabelForm = "usaNuoveFunzioniBabelForm",
  MostraAttivaDal = "mostraAttivaDal",
  ApriRubricaRiservato = "apriRubricaRiservato",
  AlbiApiUrls = "AlbiApiUrls",
  RibaltoneMantengaUtentiStruttura = "ribaltoneMantengaUtentiStruttura",
  EscludiArchiviChiusiFromAbilitazioniMassiveGedi = "escludiArchiviChiusiFromAbilitazioniMassiveGedi",
  UseJiraForCustomerSupport = "useJiraForCustomerSupport",
  CodiciEntiValidi = "codiciEntiValidi",
  VersioneDatispecificiParer = "versioneDatispecificiParer",
  SAIOffset = "SAIOffset",
  UrlTrasformatore = "urlTrasformatore",
  AppTrasformatore = "appTrasformatore",
  PersoneValide = "personeValide",
  UsaNuovoAlbo = "usaNuovoAlbo",
  TempoEliminaArchiviazioni = "tempoEliminaArchiviazioni",
  TrasformaPrimaDiRibaltare = "trasformaPrimaDiRibaltare",
  IdVicarioDefaultPregresso = "idVicarioDefaultPregresso",
  ChiusuraArchivio = "chiusuraArchivio",
  GestioneCodiciEnti = "gestioneCodiciEnti",
  ClassificazioneAllaFoglia = "classificazioneAllaFoglia",
  AttivitaFromLastExecution = "attivitaFromLastExecution",
  FIRMA_REMOTA_CONFIGURATION = "firmaRemotaConfiguration",
  IdArchivioDefaultPregresso = "idArchivioDefaultPregresso",
  IdStrutturaDefaultPregresso = "idStrutturaDefaultPregresso",
  ImportazioneArchiviEffettuata = "importazioneArchiviEffettuata",
  PrimaCreazioneUfficiEffettuata = "primaCreazioneUfficiEffettuata",
  IntimusRedisUrl = "intimusRedisUrl",
  MailICT = "mailICT",
  SendAcipByDefault = "sendAcipByDefault",
  MaxSchedePerFiltriEdiEfiWithAutoMode = "maxSchedePerFiltriEdiEfiWithAutoMode",
  RecuperaDomicilioDigitaleInad = "recuperaDomicilioDigitaleInad",
  TabFascicoliScriptaActive = "tabFascicoliScriptaActive",
  ModelloCSV = "modelloCSV",
  PecDaBaborg = "pec_da_baborg",
  PrimoRibaltamentoDaSchemaGruEffettuato = "primo_ribaltamento_da_schema_gru_effettuato",
  AutoLetturaIp = "autoLetturaIp",
  InviaRichiestaSmartWorkingAUfficioPersonale = "inviaRichiestaSmartWorkingAUfficioPersonale",
  ControlloZeroUno = "controlloZeroUno",
  Test1 = "test1",
  Protocontatti = "protocontatti",
  ProvaParametri = "prova parametri",
  VerificatoriRubrica = "verificatoriRubrica",
  DownloadArchivioZipTokenExpireSeconds = "downloadArchivioZipTokenExpireSeconds",
  TolleranzaStrutture = "tolleranzaStrutture",
  RicalcoloPermessiArchivi = "ricalcoloPermessiArchivi",
  TolleranzaAppartenenti = "tolleranzaAppartenenti",
  RibaltaAnagrafica = "ribaltaAnagrafica",
  SimilaritaMinima = "similaritàMinima",
  RubricaInternauta = "rubricaInternauta",
  FontiEsterne = "fonti_esterne",
  AccessoPoolFiltratoPerRuolo = "AccessoPoolFiltratoPerRuolo",
  GruAperto = "gru_aperto",
  TolleranzaResponsabili = "tolleranzaResponsabili",
  TolleranzaTrasformazioni = "tolleranzaTrasformazioni",
  FascicoliSAI = "fascicoliSAI",
  TolleranzaAnagrafica = "tolleranzaAnagrafica",
  GiorniPerCestinareProto = "giorni_per_cestinare_proto",
  GiorniPerTerminareProto = "giorni_per_terminare_proto",
  UseRedmineForCustomerSupport = "useRedmineForCustomerSupport",
  NumeroMaxSottoarchiviCaricabili = "numeroMaxSottoarchiviCaricabili",
  VisibilitaBollo = "visibilitaBollo",
  DataInizioPregressi = "dataInizioPregressi",
  IncludiNoteParer = "includiNoteParer",
  MailRibaltone = "mailRibaltone",
  VisibilitaPulsanteTip = "visibilitaPulsanteTip",
  TemplatePregressiDeliCSV = "templatePregressiDeliCSV",
  TemplatePregressiDeteCSV = "templatePregressiDeteCSV",
  TemplatePregressiPUCSV = "templatePregressiPUCSV",
  TemplatePregressiPECSV = "templatePregressiPECSV",
  TemplatePregressiArchiviCSV = "templatePregressiArchiviCSV",
  UsaTrasformatore = "usaTrasformatore",
  UsaGediInternauta = "usaGediInternauta",
  LivelliTitolarioAssociabiliAMassimario = "livelliTitolarioAssociabiliAMassimario",
  TabEDIDaMostrare = "tabEDIdaMostrare",
  UsaFirmoneInternauta = "usaFirmoneInternauta",
  AbilitaGestioneMassivaArchiviPerResponsabiliAndVicari = "abilitaGestioneMassivaArchiviPerResponsabiliAndVicari",
  ControlloDirettoroni = "controlloDirettoroni",
  AccessoMatrintFiltratoPerRuolo = "AccessoMatrintFiltratoPerRuolo",
  FascicoliParlanti = "fascicoliParlanti",
  InviaMailNotificaAttivitaSospese = "inviaMailNotificaAttivitàSospese",
  UsaNuovoRibaltoneVeloce = "usaNuovoRibaltoneVeloce",
  MostraSempreTabRegistrazioniEDI = "mostraSempreTabRegistrazioniEDI",
  RibaltoneConf = "ribaltoneConf",
  configurazioneRaccoltaSemplice = "configurazioneRaccoltaSemplice",
}

export type ParametriAzienda = {
  [K in ParametriAziendaKey]?: any;
  //se si vuole che un valore di parametriAzienda sia tipizzato, aggiungere qui sotto la riga corrispondente al posto di questa sopra
  // ad esempio, per tipizzare il valore di firmaRemotaConfiguration:
  // [K in ParametriAziendaKey]?:
  //   K extends ParametriAziendaKey.FirmaRemotaConfiguration ? FirmaRemotaConfigurationClass : any;
  //è un if se K è uguale a ParametriAziendaKey.FirmaRemotaConfiguration allora il valore è di tipo FirmaRemotaConfiguration,
  //  altrimenti è di tipo any
};

export const AFFERENZA_STRUTTURA = {
  DIRETTA: 1,
  FUNZIONALE: 3,
  UNIFICATA: 9,
  TEST: 7,
};

export enum TipologieDocumentiTip {
  PU = "PROTOCOLLO_IN_USCITA",
  PE = "PROTOCOLLO_IN_ENTRATA",
  DELI = "DELIBERA",
  DETE = "DETERMINA",
  ARCHIVI = "FASCICOLO",
}

export interface EntitiesStructure {
  [key: string]: EntitiesConfiguration;
}

export const ENTITIES_STRUCTURE: EntitiesStructure = {
  baborg: {
    afferenzastruttura: {
      path: "afferenzastruttura",
      standardProjections: {
        AfferenzaStrutturaWithPlainFields: "AfferenzaStrutturaWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "afferenzastruttura",
      keyName: "id",
    },
    importazioniorganigrammaold: {
      path: "importazioniorganigrammaold",
      standardProjections: {
        ImportazioniOrganigrammaOldWithIdAziendaAndIdPersona: "ImportazioniOrganigrammaOldWithIdAziendaAndIdPersona",
      },
      customProjections: {},
      collectionResourceRel: "importazioniorganigrammaold",
      keyName: "id",
    },
    azienda: {
      path: "azienda",
      standardProjections: { AziendaWithPlainFields: "AziendaWithPlainFields" },
      customProjections: {
        AziendaWithRibaltoneDaLanciareListCustom: "AziendaWithRibaltoneDaLanciareListCustom",
        CustomAziendaDescriptionFields: "CustomAziendaDescriptionFields",
      },
      collectionResourceRel: "azienda",
      keyName: "id",
    },
    tipologiastruttura: {
      path: "tipologiastruttura",
      standardProjections: {
        TipologiaStrutturaWithPlainFields: "TipologiaStrutturaWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "tipologiastruttura",
      keyName: "id",
    },
    attributistruttura: {
      path: "attributistruttura",
      standardProjections: {
        AttributiStrutturaWithIdStrutturaAndIdTipologiaStruttura: "AttributiStrutturaWithIdStrutturaAndIdTipologiaStruttura",
        AttributiStrutturaWithIdTipologiaStruttura: "AttributiStrutturaWithIdTipologiaStruttura",
        AttributiStrutturaWithPlainFields: "AttributiStrutturaWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "attributistruttura",
      keyName: "id",
    },
    struttura: {
      path: "struttura",
      standardProjections: {
        StrutturaWithWithPlainFields: "StrutturaWithWithPlainFields",
        StrutturaWithIdAzienda: "StrutturaWithIdAzienda",
        StrutturaWithAttributiStrutturaAndIdAzienda: "StrutturaWithAttributiStrutturaAndIdAzienda",
        StrutturaWithIdAziendaAndUtenteStrutturaList: "StrutturaWithIdAziendaAndUtenteStrutturaList",
        StrutturaWithIdAziendaAndIdStrutturaPadre: "StrutturaWithIdAziendaAndIdStrutturaPadre",
        StrutturaWithAttributiStrutturaAndIdAziendaAndIdStrutturaPadre:
          "StrutturaWithAttributiStrutturaAndIdAziendaAndIdStrutturaPadre",
        StrutturaWitStruttureFiglieList: "StrutturaWitStruttureFiglieList",
      },
      customProjections: {
        StrutturaWithAttributiStrutturaIdAziendaIdStrutturaPadreExpandedCustom:
          "StrutturaWithAttributiStrutturaIdAziendaIdStrutturaPadreExpandedCustom",
        UfficioWithStruttureConnesseCustom: "UfficioWithStruttureConnesseCustom",
        UtenteStrutturaWithIdAfferenzaStrutturaCustom: "UtenteStrutturaWithIdAfferenzaStrutturaCustom",
        StrutturaPlainWithPermessiCustom: "StrutturaPlainWithPermessiCustom",
        StrutturaWithIdAziendaAndPermessiCustom: "StrutturaWithIdAziendaAndPermessiCustom",
      },
      collectionResourceRel: "struttura",
      keyName: "id",
    },
    storicorelazione: {
      path: "storicorelazione",
      standardProjections: {
        StoricoRelazioneWithIdStrutturaFiglia: "StoricoRelazioneWithIdStrutturaFiglia",
        StoricoRelazioneWithIdStrutturaFigliaAndIdStrutturaPadre: "StoricoRelazioneWithIdStrutturaFigliaAndIdStrutturaPadre",
        StoricoRelazioneWithIdStrutturaPadre: "StoricoRelazioneWithIdStrutturaPadre",
        StoricoRelazioneWithPlainFields: "StoricoRelazioneWithPlainFields",
      },
      customProjections: {
        StoricoRelazioneWithIdStrutturaFigliaCustom: "StoricoRelazioneWithIdStrutturaFigliaCustom",
      },
      collectionResourceRel: "storicorelazione",
      keyName: "id",
    },
    utente: {
      path: "utente",
      standardProjections: {
        UtenteWithPlainFields: "UtenteWithPlainFields",
        UtenteWithIdPersona: "UtenteWithIdPersona",
        UtenteWithIdAziendaAndIdPersona: "UtenteWithIdAziendaAndIdPersona",
        UtenteWithIdAziendaAndIdPersonaAndUtenteStrutturaList: "UtenteWithIdAziendaAndIdPersonaAndUtenteStrutturaList",
      },
      customProjections: {
        UtenteWithIdPersonaAndPermessiCustom: "UtenteWithIdPersonaAndPermessiCustom",
        UtenteWithIdPersonaAndPermessiByIdUtenteCustom: "UtenteWithIdPersonaAndPermessiByIdUtenteCustom",
        UtenteWithStruttureAndResponsabiliCustom: "UtenteWithStruttureAndResponsabiliCustom",
      },
      collectionResourceRel: "utente",
      keyName: "id",
    },
    utentestruttura: {
      path: "utentestruttura",
      standardProjections: {
        UtenteStrutturaWithPlainFields: "UtenteStrutturaWithPlainFields",
        UtenteStrutturaWithIdAfferenzaStrutturaAndIdStruttura: "UtenteStrutturaWithIdAfferenzaStrutturaAndIdStruttura",
      },
      customProjections: {
        UtenteStrutturaWithIdAfferenzaStrutturaCustom: "UtenteStrutturaWithIdAfferenzaStrutturaCustom",
        UtenteStrutturaWithAfferenzaPrimaraCustom: "UtenteStrutturaWithAfferenzaPrimaraCustom",
        UtenteStrutturaExpandedCustom: "UtenteStrutturaExpandedCustom",
      },
      collectionResourceRel: "utentestruttura",
      keyName: "id",
    },
    strutturaunificata: {
      path: "strutturaunificata",
      standardProjections: {
        StrutturaUnificataWithIdStrutturaDestinazioneAndIdStrutturaSorgente:
          "StrutturaUnificataWithIdStrutturaDestinazioneAndIdStrutturaSorgente",
      },
      customProjections: { StrutturaUnificataCustom: "StrutturaUnificataCustom" },
      collectionResourceRel: "strutturaunificata",
      keyName: "id",
    },
    pec: {
      path: "pec",
      standardProjections: {
        PecWithPlainFields: "PecWithPlainFields",
        PecWithTagList: "PecWithTagList",
        PecWithFolderList: "PecWithFolderList",
        PecWithFolderListAndTagList: "PecWithFolderListAndTagList",
        PecWithFolderListAndPecAziendaList: "PecWithFolderListAndPecAziendaList",
        PecWithFolderListAndPecAziendaListAndTagList: "PecWithFolderListAndPecAziendaListAndTagList",
        PecWithIdPecProvider: "PecWithIdPecProvider",
      },
      customProjections: {
        CustomPecWithFolderListAndPecAziendaListAndTagList: "CustomPecWithFolderListAndPecAziendaListAndTagList",
        PecPlainWithPermessiAndGestoriCustom: "PecPlainWithPermessiAndGestoriCustom",
        PecPlainWithStruttureAndGestoriCustom: "PecPlainWithStruttureAndGestoriCustom",
        PecWithPecProviderAndAziendaCustom: "PecWithPecProviderAndAziendaCustom",
        PecPlainWithPermessiCustom: "PecPlainWithPermessiCustom",
      },
      collectionResourceRel: "pec",
      keyName: "id",
    },
    persona: {
      path: "persona",
      standardProjections: {
        PersonaWithPlainFields: "PersonaWithPlainFields",
        PersonaWithUtenteList: "PersonaWithUtenteList",
        PersonaWithAttivitaList: "PersonaWithAttivitaList",
        PersonaWithAttivitaListAndUtenteList: "PersonaWithAttivitaListAndUtenteList",
        PersonaWithAttivitaFattaList: "PersonaWithAttivitaFattaList",
        PersonaWithAttivitaFattaListAndUtenteList: "PersonaWithAttivitaFattaListAndUtenteList",
        PersonaWithAttivitaFattaListAndAttivitaList: "PersonaWithAttivitaFattaListAndAttivitaList",
        PersonaWithAttivitaFattaListAndAttivitaListAndUtenteList: "PersonaWithAttivitaFattaListAndAttivitaListAndUtenteList",
        PersonaWithImpostazioniApplicazioniList: "PersonaWithImpostazioniApplicazioniList",
      },
      customProjections: {
        PersonaPlainWithPermessiCustom: "PersonaPlainWithPermessiCustom",
        CustomPersonaLogin: "CustomPersonaLogin",
      },
      collectionResourceRel: "persona",
      keyName: "id",
    },
    pecprovider: {
      path: "pecprovider",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "pecprovider",
      keyName: "id",
    },
    pecazienda: {
      path: "pecazienda",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "pecazienda",
      keyName: "id",
    },
  },
  messaggero: {
    amministrazionemessaggio: {
      path: "amministrazionemessaggio",
      standardProjections: {
        AmministrazioneMessaggioWithPlainFields: "AmministrazioneMessaggioWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "amministrazionemessaggio",
      keyName: "id",
    },
    templatemessaggio: {
      path: "templatemessaggio",
      standardProjections: {
        TemplateMessaggioWithPlainFields: "TemplateMessaggioWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "templatemessaggio",
      keyName: "id",
    },
  },
  titolario: {
    titolo: {
      path: "titolo",
      standardProjections: {
        TitoloWithPlainFields: "TitoloWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "titolo",
      keyName: "id",
    },
    massimario: {
      path: "massimario",
      standardProjections: {
        MassimarioWithPlainFields: "MassimarioWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "massimario",
      keyName: "id",
    },
    massimariotitolo: {
      path: "massimariotitolo",
      standardProjections: {
        MassimarioTitoloWithPlainFields: "MassimarioTitoloWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "massimariotitolo",
      keyName: "id",
    },
    registrocreazione: {
      path: "registrocreazione",
      standardProjections: {
        RegistroCreazioneWithPlainFields: "RegistroCreazioneWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "registrocreazione",
      keyName: "id",
    },
    versione: {
      path: "versione",
      standardProjections: {
        VersioneWithPlainFields: "VersioneWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "versione",
      keyName: "id",
    },
  },
  permessi: {
    ambitisemantici: {
      path: "ambitosemantico",
      standardProjections: {
        AmbitoSemanticoWithPlainFields: "AmbitoSemanticoWithPlainFields",
      },
      customProjections: {
        AmbitiSemanticiWithPredicatiExpanded: "AmbitiSemanticiWithPredicatiExpanded",
        AmbitiSemanticiWithPredicatiAmbitiExpanded: "AmbitiSemanticiWithPredicatiAmbitiExpanded",
      },
      collectionResourceRel: "ambitosemantico",
      keyName: "id",
    },
  },
  scrivania: {
    attivita: {
      path: "attivita",
      standardProjections: {},
      customProjections: {
        AttivitaWithIdApplicazioneAndIdAziendaAndTransientFields: "AttivitaWithIdApplicazioneAndIdAziendaAndTransientFields",
      },
      collectionResourceRel: "attivita",
      keyName: "id",
    },
    attivitafatta: {
      path: "attivitafatta",
      standardProjections: {},
      customProjections: {
        AttivitaFattaWithIdApplicazioneAndIdAziendaAndTransientFields:
          "AttivitaFattaWithIdApplicazioneAndIdAziendaAndTransientFields",
      },
      collectionResourceRel: "attivitafatta",
      keyName: "id",
    },
    menu: {
      path: "menu",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "menu",
      keyName: "id",
    },
    autorizzatoremodifichedocumentali: {
      path: "autorizzatoremodifichedocumentali",
      standardProjections: {
        AutorizzatoreModificheDocumentaliWithIdPersona: "AutorizzatoreModificheDocumentaliWithIdPersona",
      },
      customProjections: {},
      collectionResourceRel: "autorizzatoremodifichedocumentali",
      keyName: "id",
    },
  },
  configurazione: {
    applicazione: {
      path: "applicazione",
      standardProjections: {
        ApplicazioneWithPlainFields: "ApplicazioneWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "applicazione",
      keyName: "id",
    },
    impostazioniapplicazioni: {
      path: "impostazioniapplicazioni",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "impostazioniapplicazioni",
      keyName: "id",
    },
    parametroaziende: {
      path: "parametroaziende",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "parametroaziende",
      keyName: "id",
    },
    firmepersona: {
      path: "firmepersona",
      standardProjections: {
        FirmePersonaWithPlainFields: "FirmePersonaWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "firmepersona",
      keyName: "id",
    },
    dominiofirma: {
      path: "dominiofirma",
      standardProjections: {
        DominioFirmaWithPlainFields: "DominioFirmaWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "dominiofirma",
      keyName: "codice",
    },
  },
  shpeck: {
    message: {
      path: "message",
      standardProjections: {},
      customProjections: {
        CustomMessageForMailList: "CustomMessageForMailList",
        CustomRecepitWithAddressList: "CustomRecepitWithAddressList",
      },
      collectionResourceRel: "message",
      keyName: "id",
    },
    messagewithfolderview: {
      path: "messagewithfolderview",
      standardProjections: {},
      customProjections: {
        CustomMessageWithFolderViewForMailList: "CustomMessageWithFolderViewForMailList",
      },
      collectionResourceRel: "messagewithfolderview",
      keyName: "id",
    },
    messagewithtagview: {
      path: "messagewithtagview",
      standardProjections: {},
      customProjections: {
        CustomMessageWithTagViewForMailList: "CustomMessageWithTagViewForMailList",
      },
      collectionResourceRel: "messagewithtagview",
      keyName: "id",
    },
    projectedmessage: {
      path: "projectedmessage",
      standardProjections: {
        ProjectedMessageWithPlainFields: "ProjectedMessageWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "projectedmessage",
      keyName: "id",
    },
    projectedmessagefortagfilter: {
      path: "projectedmessagefortagfilter",
      standardProjections: {
        ProjectedMessageForTagFilterWithPlainFields: "ProjectedMessageForTagFilterWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "projectedmessagefortagfilter",
      keyName: "id",
    },
    recepit: {
      path: "recepit",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "recepit",
      keyName: "id",
    },
    address: {
      path: "address",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "address",
      keyName: "id",
    },
    messageaddress: {
      path: "messageaddress",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "messageaddress",
      keyName: "id",
    },
    folder: {
      path: "folder",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "folder",
      keyName: "id",
    },
    messagefolder: {
      path: "messagefolder",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "messagefolder",
      keyName: "id",
    },
    tag: {
      path: "tag",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "tag",
      keyName: "id",
    },
    messagetag: {
      path: "messagetag",
      standardProjections: {
        MessageTagWithIdTag: "MessageTagWithIdTag",
        MessageTagWithIdMessage: "MessageTagWithIdMessage",
        MessageTagWithIdTagAndIdUtente: "MessageTagWithIdTagAndIdUtente",
        MessageTagWithIdMessageAndIdTag: "MessageTagWithIdMessageAndIdTag",
        MessageTagWithIdMessageAndIdTagAndIdUtente: "MessageTagWithIdMessageAndIdTagAndIdUtente",
      },
      customProjections: {},
      collectionResourceRel: "messagetag",
      keyName: "id",
    },
    rawmessage: {
      path: "rawmessage",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "rawmessage",
      keyName: "id",
    },
    draft: {
      path: "draft",
      standardProjections: {},
      customProjections: {
        CustomDraftWithPlainFields: "CustomDraftWithPlainFields",
      },
      collectionResourceRel: "draft",
      keyName: "id",
    },
    draftlite: {
      path: "draftlite",
      standardProjections: {
        DraftLiteWithPlainFields: "DraftLiteWithPlainFields",
        DraftLiteWithIdPec: "DraftLiteWithIdPec",
      },
      customProjections: {},
      collectionResourceRel: "draftlite",
      keyName: "id",
    },
    outbox: {
      path: "outbox",
      standardProjections: {},
      customProjections: {
        CustomOutboxWithPlainFields: "CustomOutboxWithPlainFields",
      },
      collectionResourceRel: "outbox",
      keyName: "id",
    },
    outboxLite: {
      path: "outboxLite",
      standardProjections: {
        OutboxLiteWithPlainFields: "OutboxLiteWithPlainFields",
        OutboxLiteWithIdPec: "OutboxLiteWithIdPec",
      },
      customProjections: {},
      collectionResourceRel: "outboxLite",
      keyName: "id",
    },
    note: {
      path: "note",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "note",
      keyName: "id",
    },
  },
  ribaltoneutils: {
    ribaltonedalanciare: {
      path: "ribaltonedalanciare",
      standardProjections: {
        RibaltoneDaLanciareWithIdAziendaAndIdUtente: "RibaltoneDaLanciareWithIdAziendaAndIdUtente",
      },
      customProjections: {
        RibaltoneDaLanciareWithIdAziendaAndIdUtenteCustom: "RibaltoneDaLanciareWithIdAziendaAndIdUtenteCustom",
      },
      collectionResourceRel: "ribaltonedalanciare",
      keyName: "id",
    },
    storicoattivazione: {
      path: "storicoattivazione",
      standardProjections: {
        StoricoAttivazioneWithIdUtente: "StoricoAttivazioneWithIdUtente",
        StoricoAttivazioneWithIdAziendaAndIdUtente: "StoricoAttivazioneWithIdAziendaAndIdUtente",
      },
      customProjections: {
        StoricoAttivazioneWithIdUtenteCustom: "StoricoAttivazioneWithIdUtenteCustom",
      },
      collectionResourceRel: "storicoattivazione",
      keyName: "id",
    },
  },
  ribaltonedati: {
    ribaltoneDataConfiguration: {
      path: "ribaltonedataconfiguration",
      standardProjections: {},
      customProjections: {
        CustomRibaltoneDataConfigurationWithoutDatiSensibili: "CustomRibaltoneDataConfigurationWithoutDatiSensibili",
      },
      collectionResourceRel: "ribaltonedataconfiguration",
      keyName: "id",
    },
    importazioniOrganigramma: {
      path: "importazioniorganigramma",
      standardProjections: {
        ImportazioniOrganigrammaWithIdAziendaAndIdPersona: "ImportazioniOrganigrammaWithIdAziendaAndIdPersona",
      },
      customProjections: {},
      collectionResourceRel: "importazioniorganigramma",
      keyName: "id",
    },
    fonteaggiuntaappartenente: {
      path: "fonteaggiuntaappartenente",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "fonteaggiuntaappartenente",
      keyName: "id",
    },
  },
  rubrica: {
    contatto: {
      path: "contatto",
      standardProjections: {
        ContattoWithPlainFields: "ContattoWithPlainFields",
        ContattoWithIdPersonaAndIdPersonaCreazioneAndIdStruttura: "ContattoWithIdPersonaAndIdPersonaCreazioneAndIdStruttura",
        ContattoWithEmailListAndIdPersonaAndIdPersonaCreazioneAndIndirizziListAndTelefonoList:
          "ContattoWithEmailListAndIdPersonaAndIdPersonaCreazioneAndIndirizziListAndTelefonoList",
        // tslint:disable-next-line:max-line-length
        ContattoWithContattiDelGruppoListAndEmailListAndGruppiDelContattoListAndIdContattoPadreAndIdPersonaAndIdPersonaCreazioneAndIdStrutturaAndIdUtenteCreazioneAndIndirizziListAndTelefonoList:
          "ContattoWithContattiDelGruppoListAndEmailListAndGruppiDelContattoListAndIdContattoPadreAndIdPersonaAndIdPersonaCreazioneAndIdStrutturaAndIdUtenteCreazioneAndIndirizziListAndTelefonoList",
      },
      customProjections: {
        CustomContattoGruppoDetail: "CustomContattoGruppoDetail",
        CustomContattoEsternoDetail: "CustomContattoEsternoDetail",
      },
      collectionResourceRel: "contatto",
      keyName: "id",
    },
    contattocondettaglioprincipale: {
      path: "contattocondettaglioprincipale",
      standardProjections: {
        ContattoConDettaglioPrincipaleWithPlainFields: "ContattoConDettaglioPrincipaleWithPlainFields",
        ContattoConDettaglioPrincipaleWithIdPersonaCreazioneAndIdStruttura:
          "ContattoConDettaglioPrincipaleWithIdPersonaCreazioneAndIdStruttura",
      },
      customProjections: {
        CustomContattoListFast: "CustomContattoListFast",
      },
      collectionResourceRel: "contattocondettaglioprincipale",
      keyName: "id",
    },
    gruppiContatti: {
      path: "gruppiContatti",
      standardProjections: {
        gruppiContattiWithPlainFields: "gruppiContattiWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "gruppiContatti",
      keyName: "id",
    },
    dettagliocontatto: {
      path: "dettagliocontatto",
      standardProjections: {
        DettaglioContattoWithPlainFields: "DettaglioContattoWithPlainFields",
        DettaglioContattoWithEmailAndIndirizzoAndTelefono: "DettaglioContattoWithEmailAndIndirizzoAndTelefono",
        DettaglioContattoWithIdContatto: "DettaglioContattoWithIdContatto",
        DettaglioContattoWithEmailAndIdContattoAndIndirizzoAndTelefono:
          "DettaglioContattoWithEmailAndIdContattoAndIndirizzoAndTelefono",
      },
      customProjections: {},
      collectionResourceRel: "dettagliocontatto",
      keyName: "id",
    },
  },
  scripta: {
    archiviodetail: {
      path: "archiviodetail",
      standardProjections: {
        ArchivioDetailWithIdAziendaAndIdPersonaCreazioneAndIdPersonaResponsabileAndIdStruttura:
          "ArchivioDetailWithIdAziendaAndIdPersonaCreazioneAndIdPersonaResponsabileAndIdStruttura",
      },
      customProjections: {
        CustomArchivioDetailExtended: "CustomArchivioDetailExtended",
      },
      collectionResourceRel: "archiviodetail",
      keyName: "id",
    },
    archiviodetailview: {
      path: "archiviodetailview",
      standardProjections: {
        ArchivioDetailViewWithIdAziendaAndIdPersonaCreazioneAndIdPersonaResponsabileAndIdStruttura:
          "ArchivioDetailViewWithIdAziendaAndIdPersonaCreazioneAndIdPersonaResponsabileAndIdStruttura",
      },
      customProjections: {
        CustomArchivioDetailViewExtended: "CustomArchivioDetailViewExtended",
      },
      collectionResourceRel: "archiviodetailview",
      keyName: "id",
    },
    archiviorecente: {
      path: "archiviorecente",
      standardProjections: {
        ArchivioRecenteWithIdPersona: "ArchivioRecenteWithIdPersona",
      },
      customProjections: {
        CustomArchivioRecenteWithIdArchivioDetail: "CustomArchivioRecenteWithIdArchivioDetail",
      },
      collectionResourceRel: "archiviorecente",
      keyName: "id",
    },
    permessoarchivio: {
      path: "permessoarchivio",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "permessoarchivio",
      keyName: "id",
    },
    archiviodiinteresse: {
      path: "archiviodiinteresse",
      standardProjections: {
        ArchivioDiInteresseWithPlainFields: "ArchivioDiInteresseWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "archiviodiinteresse",
      keyName: "id",
    },
    attoredoc: {
      path: "attoredoc",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "attoredoc",
      keyName: "id",
    },
    attorearchivio: {
      path: "attorearchivio",
      standardProjections: {
        AttoreArchivioWithIdPersonaAndIdStruttura: "AttoreArchivioWithIdPersonaAndIdStruttura",
      },
      customProjections: {},
      collectionResourceRel: "attorearchivio",
      keyName: "id",
    },
    archivio: {
      path: "archivio",
      standardProjections: {
        ArchivioWithIdAziendaAndIdMassimarioAndIdTitolo: "ArchivioWithIdAziendaAndIdMassimarioAndIdTitolo",
      },
      customProjections: {
        CustomArchivioWithIdAziendaAndIdMassimarioAndIdTitolo: "CustomArchivioWithIdAziendaAndIdMassimarioAndIdTitolo",
      },
      collectionResourceRel: "archivio",
      keyName: "id",
    },
    archiviodoc: {
      path: "archiviodoc",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "archiviodoc",
      keyName: "id",
    },
    doc: {
      path: "doc",
      standardProjections: {
        DocWithIdAziendaAndIdPersonaCreazione: "DocWithIdAziendaAndIdPersonaCreazione",
        DocWithDestinatariAndIdAziendaAndIdPersonaCreazioneAndMittenti:
          "DocWithDestinatariAndIdAziendaAndIdPersonaCreazioneAndMittenti",
      },
      customProjections: { DocWithAll: "DocWithAll" },
      collectionResourceRel: "doc",
      keyName: "id",
    },
    docannullato: {
      path: "docannullato",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "docannullato",
      keyName: "id",
    },
    docdetail: {
      path: "docdetail",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "docdetail",
      keyName: "id",
    },
    docdetailview: {
      path: "docdetailview",
      standardProjections: {
        DocDetailViewWithIdApplicazioneAndIdAziendaAndIdPersonaRedattriceAndIdPersonaResponsabileProcedimentoAndIdStrutturaRegistrazioneAndPermessoDocList:
          "DocDetailViewWithIdApplicazioneAndIdAziendaAndIdPersonaRedattriceAndIdPersonaResponsabileProcedimentoAndIdStrutturaRegistrazioneAndPermessoDocList",
      },
      customProjections: {},
      collectionResourceRel: "docdetailview",
      keyName: "id",
    },
    projecteddocdetail: {
      path: "projecteddocdetail",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "projecteddocdetail",
      keyName: "id",
    },
    projecteddocdetailwithpermessodoc: {
      path: "projecteddocdetailwithpermessodoc",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "projecteddocdetailwithpermessodoc",
      keyName: "id",
    },
    docdoc: {
      path: "docdoc",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "docdoc",
      keyName: "id",
    },
    permessodoc: {
      path: "permessodoc",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "permessodoc",
      keyName: "id",
    },
    mezzo: {
      path: "mezzo",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "mezzo",
      keyName: "id",
    },
    related: {
      path: "related",
      standardProjections: {
        RelatedWithIdContatto: "RelatedWithIdContatto",
        RelatedWithIdContattoAndIdGruppo: "RelatedWithIdContattoAndIdGruppo",
        RelatedWithIdGruppo: "RelatedWithIdGruppo",
        RelatedWithRelatedList: "RelatedWithRelatedList",
        RelatedWithSpedizioneList: "RelatedWithSpedizioneList",
      },
      customProjections: {},
      collectionResourceRel: "related",
      keyName: "id",
    },
    spedizione: {
      path: "spedizione",
      standardProjections: {
        SpedizioneWithIdMessageAndIdMezzo: "SpedizioneWithIdMessageAndIdMezzo",
        SpedizioneWithIdMezzo: "SpedizioneWithIdMezzo",
        SpedizioneWithIdMezzoAndIdRelated: "SpedizioneWithIdMezzoAndIdRelated",
        SpedizioneWithIdMezzoAndIdSmistamento: "SpedizioneWithIdMezzoAndIdSmistamento",
      },
      customProjections: {},
      collectionResourceRel: "spedizione",
      keyName: "id",
    },
    collegiosindacale: {
      path: "collegiosindacale",
      standardProjections: {
        CollegioSindacaleWithPlainFields: "CollegioSindacaleWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "collegiosindacale",
      keyName: "id",
    },
    smistamento: {
      path: "smistamento",
      standardProjections: {
        SmistamentoWithIdStruttuta: "SmistamentoWithIdStruttuta",
      },
      customProjections: {},
      collectionResourceRel: "smistamento",
      keyName: "id",
    },
    allegato: {
      path: "allegato",
      standardProjections: {
        AllegatoWithIdAllegatoPadre: "AllegatoWithIdAllegatoPadre",
      },
      customProjections: {},
      collectionResourceRel: "allegato",
      keyName: "id",
    },
    massimario: {
      path: "massimario",
      standardProjections: {
        MassimarioWithTitoli: "MassimarioWithTitoli",
      },
      customProjections: {},
      collectionResourceRel: "massimario",
      keyName: "id",
    },
    titolo: {
      path: "titolo",
      standardProjections: {
        TitoloWithPlainFields: "TitoloWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "titolo",
      keyName: "id",
    },
    noteversamento: {
      path: "noteversamento",
      standardProjections: {
        NoteVersamentoWithPlainFields: "NoteVersamentoWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "noteversamento",
      keyName: "id",
    },
    monitoraggio: {
      path: "monitoraggio",
      standardProjections: {
        MonitoraggioWithPlainFields: "MonitoraggioWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "monitoraggio",
      keyName: "id",
    },
    raccoltaSemplice: {
      path: "raccoltasemplice",
      standardProjections: {
        RaccoltaSempliceWithPlainFields: "RaccoltaSempliceWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "raccoltasemplice",
      keyName: "id",
    },
    tipologiaRaccoltaSemplice: {
      path: "tipologiaraccoltasemplice",
      standardProjections: {
        TipologiaRaccoltaSempliceWithPlainFields: "TipologiaRaccoltaSempliceWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "tipologiaraccoltasemplice",
      keyName: "id",
    },
    tipoarchiviodamostrare: {
      path: "tipoarchiviodamostrare",
      standardProjections: {
        TipoArchivioDaMostrareWithPlainFields: "TipoArchivioDaMostrareWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "tipoarchiviodamostrare",
      keyName: "id",
    },
    registro: {
      path: "registro",
      standardProjections: {
        MonitoraggioWithPlainFields: "RegistroWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "registro",
      keyName: "id",
    },
    firmatario: {
      path: "firmatario",
      standardProjections: {
        FirmatarioWithPlainFields: "FirmatarioWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "firmatario",
      keyName: "id",
    },
    firmatarioAllegato: {
      path: "firmatarioAllegato",
      standardProjections: {
        FirmatarioAllegatoWithPlainFields: "FirmatarioAllegatoWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "firmatarioAllegato",
      keyName: "id",
    },
    storicoclassificazione: {
      path: "storicoclassificazione",
      standardProjections: {
        StoricoClassificazioneWithIdPersonaInserenteAndIdTitolo: "StoricoClassificazioneWithIdPersonaInserenteAndIdTitolo",
      },
      customProjections: {},
      collectionResourceRel: "storicoclassificazione",
      keyName: "id",
    },
  },
  tip: {
    sessioneimportazione: {
      path: "sessioneimportazione",
      standardProjections: {
        SessioneImportazioneWithPlainFields: "SessioneImportazioneWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "sessioneimportazione",
      keyName: "id",
    },
    importazionedocumento: {
      path: "importazionedocumento",
      standardProjections: {
        ImportazioneDocumentoWithPlainFields: "ImportazioneDocumentoWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "importazionedocumento",
      keyName: "id",
    },
  },
  logs: {
    krint: {
      path: "krint",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "krint",
      keyName: "id",
    },
  },
  tools: {
    supportedfile: {
      path: "supportedfile",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "supportedfile",
      keyName: "id",
    },
  },
  versatore: {
    sessioneversamento: {
      path: "sessioneversamento",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "sessioneversamento",
      keyName: "id",
    },
    versamento: {
      path: "versamento",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "versamento",
      keyName: "id",
    },
    versamentoallegato: {
      path: "versamentoallegato",
      standardProjections: {},
      customProjections: {},
      collectionResourceRel: "versamentoallegato",
      keyName: "id",
    },
  },
  lotti: {
    contraente: {
      path: "contraente",
      standardProjections: {
        ContraenteWithPlainFields: "ContraenteWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "contraente",
      keyName: "id",
    },
    tipologia: {
      path: "tipologia",
      standardProjections: {
        TipologiaWithPlainFields: "TipologiaWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "tipologia",
      keyName: "id",
    },
    ruolocomponente: {
      path: "ruolocomponente",
      standardProjections: {
        RuoloComponenteWithPlainFields: "RuoloComponenteWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "ruolocomponente",
      keyName: "id",
    },
    componente: {
      path: "componente",
      standardProjections: {
        ComponenteWithIdRuolo: "ComponenteWithIdRuolo",
      },
      customProjections: {},
      collectionResourceRel: "componente",
      keyName: "id",
    },
    gruppolotto: {
      path: "gruppolotto",
      standardProjections: {
        GruppoLottoWithComponentiList: "GruppoLottoWithComponentiList",
      },
      customProjections: {},
      collectionResourceRel: "gruppolotto",
      keyName: "id",
    },
    lotto: {
      path: "lotto",
      standardProjections: {
        LottoWithGruppiListAndIdContraenteAndIdDocAndIdTipologia: "LottoWithGruppiListAndIdContraenteAndIdDocAndIdTipologia",
      },
      customProjections: {
        LottoWithAll: "LottoWithAll",
      },
      collectionResourceRel: "lotto",
      keyName: "id",
    },
  },
  masterjobs: {
    job: {
      path: "job",
      standardProjections: {
        JobWithPlainFields: "JobWithPlainFields",
      },
      customProjections: {},
      collectionResourceRel: "job",
      keyName: "id",
    },
  },
};
