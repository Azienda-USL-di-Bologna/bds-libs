/*
 * Public API Surface of internauta-model
 */

export * from "./lib/internauta-model.module";

// Baborg
export * from "./lib/entities/baborg/AfferenzaStruttura";
export * from "./lib/entities/baborg/Azienda";
export * from "./lib/entities/baborg/Persona";
export * from "./lib/entities/baborg/Struttura";
export * from "./lib/entities/baborg/TipologiaStruttura";
export * from "./lib/entities/baborg/AttributiStruttura";
export * from "./lib/entities/baborg/StrutturaUnificata";
export * from "./lib/entities/baborg/Ruolo";
export * from "./lib/entities/baborg/Utente";
export * from "./lib/entities/baborg/UtenteStruttura";
export * from "./lib/entities/baborg/Pec";
export * from "./lib/entities/baborg/PecAzienda";
export * from "./lib/entities/baborg/PecProvider";

export * from "./lib/entities/baborg/ImportazioniOrganigramma";
export * from "./lib/entities/baborg/StoricoRelazione";

// Messaggero
export * from "./lib/entities/messaggero/AmministrazioneMessaggio";
export * from "./lib/entities/messaggero/TemplateMessaggio";

// Scrivania
export * from "./lib/entities/scrivania/Attivita";
export * from "./lib/entities/scrivania/AttivitaFatta";
export * from "./lib/entities/scrivania/Menu";
export * from "./lib/entities/scrivania/AutorizzatoreModificheDocumentali";

// Configurazione
export * from "./lib/entities/configurazione/Applicazione";
export * from "./lib/entities/configurazione/ImpostazioniApplicazioni";
export * from "./lib/entities/configurazione/ParametroAziende";
export * from "./lib/entities/configurazione/FirmePersona";
export * from "./lib/entities/configurazione/DominioFirma";

// Shpeck
export * from "./lib/entities/shpeck/Address";
export * from "./lib/entities/shpeck/Folder";
export * from "./lib/entities/shpeck/Message";
export * from "./lib/entities/shpeck/MessageAddress";
export * from "./lib/entities/shpeck/MessageDoc";
export * from "./lib/entities/shpeck/MessageFolder";
export * from "./lib/entities/shpeck/MessageTag";
export * from "./lib/entities/shpeck/Note";
export * from "./lib/entities/shpeck/Outbox";
export * from "./lib/entities/shpeck/RawMessage";
export * from "./lib/entities/shpeck/Recepit";
export * from "./lib/entities/shpeck/Draft";
export * from "./lib/entities/shpeck/Tag";
export * from "./lib/entities/shpeck/views/DraftLite";
export * from "./lib/entities/shpeck/views/OutboxLite";
export * from "./lib/entities/shpeck/views/MessageWithFolderView";
export * from "./lib/entities/shpeck/views/MessageWithTagView";

// Rubrica
export * from "./lib/entities/rubrica/ContattiConflittuali";
export * from "./lib/entities/rubrica/Contatto";
export * from "./lib/entities/rubrica/ContattoConDettaglioPrincipale";
export * from "./lib/entities/rubrica/GruppoCSV";

export * from "./lib/entities/rubrica/DettaglioContatto";
export * from "./lib/entities/rubrica/Email";
export * from "./lib/entities/rubrica/GruppiContatti";
export * from "./lib/entities/rubrica/Indirizzo";
export * from "./lib/entities/rubrica/Telefono";
export * from "./lib/entities/rubrica/transient/SqlSimilarityResults";
export * from "./lib/entities/rubrica/transient/SqlSimilarityContact";
export * from "./lib/entities/rubrica/transient/SqlSimilarityResult";

/* SCRIPTA */
export * from "./lib/entities/scripta/Allegato";
export * from "./lib/entities/scripta/Archivio";
export * from "./lib/entities/scripta/ArchivioDiInteresse";
export * from "./lib/entities/scripta/ArchivioRecente";
export * from "./lib/entities/scripta/ArchivioDetail";
export * from "./lib/entities/scripta/ArchivioDoc";
export * from "./lib/entities/scripta/AttoreArchivio";
export * from "./lib/entities/scripta/AttoreDoc";
export * from "./lib/entities/scripta/CollegioSindacale";
export * from "./lib/entities/scripta/CollegioSindacaleDoc";
export * from "./lib/entities/scripta/DocDoc";
export * from "./lib/entities/scripta/Doc";
export * from "./lib/entities/scripta/DocAnnullato";
export * from "./lib/entities/scripta/DocDetail";
export * from "./lib/entities/scripta/PermessoArchivio";
export * from "./lib/entities/scripta/PermessoDoc";
export * from "./lib/entities/scripta/Registro";
export * from "./lib/entities/scripta/RegistroDoc";
export * from "./lib/entities/scripta/Mezzo";
export * from "./lib/entities/scripta/NotaDoc";
export * from "./lib/entities/scripta/Related";
export { Spedizione, IndirizzoSpedizione } from "./lib/entities/scripta/Spedizione";
export * from "./lib/entities/scripta/Smistamento";
export * from "./lib/entities/scripta/MassimarioOLD";
export * from "./lib/entities/scripta/NoteVersamento";
export * from "./lib/entities/scripta/TitoloOLD";
export * from "./lib/entities/scripta/Monitoraggio";
export * from "./lib/entities/scripta/TipologiaRaccoltaSemplice";
export * from "./lib/entities/titolario/Titolo";
export * from "./lib/entities/titolario/Massimario";
export * from "./lib/entities/scripta/views/ArchivioDetailView";
export * from "./lib/entities/scripta/views/DocDetailView";
export * from "./lib/entities/scripta/views/ProjectedDocDetail";
export * from "./lib/entities/scripta/views/ProjectedDocDetailWithPermessoDoc";
export * from "./lib/entities/titolario/MassimarioTitolo";
export * from "./lib/entities/titolario/Versione";
export * from "./lib/entities/titolario/RegistroCreazione";
export * from "./lib/entities/scripta/FirmatarioAllegato";
export * from "./lib/entities/scripta/Firmatario";
export * from "./lib/entities/scripta/StoricoClassificazione";
export * from "./lib/entities/scripta/TipoArchivioDaMostrare";

// Tip
export * from "./lib/entities/tip/ImportazioneDocumento";
export * from "./lib/entities/tip/SessioneImportazione";

// Firma
export * from "./lib/entities/firma/DominioAruba";
export * from "./lib/entities/firma/Configuration";
export * from "./lib/entities/firma/Provider";

// Tools
export * from "./lib/entities/tools/SupportedFile";

// Versatore
export * from "./lib/entities/versatore/SessioneVersamento";
export * from "./lib/entities/versatore/Versamento";
export * from "./lib/entities/versatore/VersamentoAllegato";

// Lotti
export * from "./lib/entities/lotti/Contraente";
export * from "./lib/entities/lotti/Tipologia";
export * from "./lib/entities/lotti/RuoloComponente";
export * from "./lib/entities/lotti/Componente";
export * from "./lib/entities/lotti/GruppoLotto";
export * from "./lib/entities/lotti/Lotto";

// Masterjobs
export * from "./lib/entities/masterjobs/Job";
export * from "./lib/entities/masterjobs/Set";

// Transient
export * from "./lib/entities/transient/PermessoEntitaStoredProcedure";
export * from "./lib/entities/transient/CategoriaPermessiStoredProcedure";
export * from "./lib/entities/transient/PermessoStoredProcedure";
export * from "./lib/entities/transient/EntitaStoredProcedure";
export * from "./lib/entities/transient/KrintLogDescription";
export * from "./lib/entities/transient/ItemMenu";

export * from "./lib/utils/internauta-utils";
export * from "./lib/entities/definitions";
export * from "./lib/entities/ribaltone-utils/RibaltoneDaLanciare";
export * from "./lib/entities/ribaltone-utils/StoricoAttivazione";

export * from "./lib/entities/ribaltone-dati/RibaltoneDataConfiguration";
export * from "./lib/entities/ribaltone-dati/DatiDaImportareTrasformazione";
export * from "./lib/entities/ribaltone-dati/DatiDaImportareAppartenente";
export * from "./lib/entities/ribaltone-dati/DatiDaImportareAnagrafica";
export * from "./lib/entities/ribaltone-dati/DatiDaImportareStruttura";
export * from "./lib/entities/ribaltone-dati/FonteAggiuntaAppartenente";

export * from "./lib/entities/gru/mdrAppartenenti";
export * from "./lib/entities/gru/mdrResponsabili";
export * from "./lib/entities/gru/mdrStruttura";
export * from "./lib/entities/gru/mdrTrasformazioni";

export * from "./lib/entities/permessi/Predicato";
export * from "./lib/entities/permessi/AmbitoSemantico";
export * from "./lib/entities/permessi/PredicatoAmbito";

// Services
export * from "./lib/services/attore-archivio.service";
export * from "./lib/services/amministrazione-messaggi.service";
export * from "./lib/services/applicazione.service";
export * from "./lib/services/archivio.service";
export * from "./lib/services/archivi-recenti.service";
export * from "./lib/services/attivita.service";
export * from "./lib/services/archivio-detail.service";
export * from "./lib/services/archivio-detail-view.service";
export * from "./lib/services/archivio-doc.service";
export * from "./lib/services/attore-doc.service";
export * from "./lib/services/azienda.service";
export * from "./lib/services/afferenza-struttura.service";
export * from "./lib/services/blackbox-permessi.service";
export * from "./lib/services/tipologia_struttura.service";
export * from "./lib/services/struttura.service";
export * from "./lib/services/struttura-unificata.service";
export * from "./lib/services/storico-relazione.service";
export * from "./lib/services/template-messaggi.service";
export * from "./lib/services/utente.service";
export * from "./lib/services/utente-struttura.service";
export * from "./lib/services/persona.service";
export * from "./lib/services/importazioni-organigramma-old.service";
export * from "./lib/services/importazioni-organigramma.service";
export * from "./lib/services/contatto.service";
export * from "./lib/services/dettaglio-contatto.service";
export * from "./lib/services/ambiti-semantici.service";
export * from "./lib/services/tools-custom-controller.service";
export * from "./lib/services/configurazione-custom-controller.service";
export * from "./lib/services/parametro-aziende.service";
export * from "./lib/services/doc.service";
export * from "./lib/services/doc-annullato.service";
export * from "./lib/services/doc-detail.service";
export * from "./lib/services/permesso-doc.service";
export * from "./lib/services/doc-detail-view.service";
export * from "./lib/services/projected-doc-detail.service";
export * from "./lib/services/projected-doc-detail-with-permesso-doc.service";
export * from "./lib/services/related.service";
export * from "./lib/services/ribaltone-data-configuration.service";
export * from "./lib/services/smistamento.service";
export * from "./lib/services/allegato.service";
export * from "./lib/services/spedizione.service";
export * from "./lib/services/mezzo.service";
export * from "./lib/services/krint.service";
export * from "./lib/services/firme-persona.service";
export * from "./lib/services/dominio-firma.service";
export * from "./lib/services/message-with-fodler-view.service";
export * from "./lib/services/message-with-tag-view.service";
export * from "./lib/services/projected-message.service";
export * from "./lib/services/projected-message-for-tag-filter.service";
export * from "./lib/services/titoloOLD.service";
export * from "./lib/services/titolo.service";
export * from "./lib/services/contatti-list-fast.service";
export * from "./lib/services/collegio-sindacale.service";
export * from "./lib/services/massimarioOLD.service";
export * from "./lib/services/massimario.service";
export * from "./lib/services/archivio-di-interesse.service";
export * from "./lib/services/autorizzatore-modifiche-documentali.service";
export * from "./lib/services/supported-file.service";
export * from "./lib/services/versamento.service";
export * from "./lib/services/sessione-importazione.service";
export * from "./lib/services/importazione-documento.service";
export * from "./lib/services/note-versamento.service";
export * from "./lib/services/lotto.service";
export * from "./lib/services/gruppo-lotto.service";
export * from "./lib/services/componente.service";
export * from "./lib/services/docdoc.service";
export * from "./lib/services/monitoraggio.service";
export * from "./lib/services/tipologia-raccolta-semplice.service";
export * from "./lib/services/raccolta-semplice.service";
export * from "./lib/services/job.service";
export * from "./lib/services/registro-creazione.service";
export * from "./lib/services/massimario.service";
export * from "./lib/services/massimario-titolo.service";
export * from "./lib/services/versione.service";
export * from "./lib/services/registro.service";
export * from "./lib/services/firmatario.service";
export * from "./lib/services/firmatario-allegato.service";
export * from "./lib/services/storico-classificazione.service";
export * from "./lib/services/fonte-aggiunta-appartenente.service";
export * from "./lib/services/ribaltone-da-lanciare.service";
export * from "./lib/services/tipo-archivio-da-mostrare.service";
