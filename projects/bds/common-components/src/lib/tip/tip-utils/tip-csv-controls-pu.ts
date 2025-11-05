import { GenericCSVRow, isDateValid } from "./tip-constants";

const rename =
  /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

export function tipCSVControlsPU(riga: GenericCSVRow) {
  // il numero è testo libero, quindi controllo solo che ci sia
  if (!riga.numero) {
    riga.addError("numero", "Il numero di protocollo è obbligatorio.");
  }

  // l'anno deve esserci, ed essere in formato yyyy
  if (!riga.anno) {
    riga.addError("anno", "L'anno è obbligatorio.");
  } else if (riga.anno.length !== 4 || !Number(riga.anno)) {
    riga.addError("anno", "L'anno deve essere in formato 'yyyy'.");
  }

  // l'oggetto è testo libero, quindi controllo solo che ci sia
  if (!riga.oggetto) {
    riga.addError("oggetto", "L'oggetto è obbligatorio.");
  }

  // controllo che la data di registrazione sia presente e ben formattata
  if (!isDateValid(riga.dataRegistrazione)) {
    riga.addError("dataRegistrazione", "La data di registrazione deve essere nel formato dd/mm/yyyy.");
  }

  // i destinatari principali devono esistere
  if (!riga.destinatariPrincipali) {
    riga.addError("destinatariPrincipali", "È obbligatorio almeno un destinatario principale.");
  }

  // TODO (m.bandini): forse da riorganizzare
  // gli indirizzi dei destinatari principali devono essere tanti quanti i destinatari
  else if (
    !!riga.indirizziDestinatariPrincipali &&
    riga.indirizziDestinatariPrincipali.split("#").length !== riga.destinatariPrincipali.split("#").length
  ) {
    riga.addError(
      "destinatariPrincipali",
      "Gli indirizzi dei destinatari principali devono essere tanti quanti i destinatari stessi."
    );
    riga.addError(
      "indirizziDestinatariPrincipali",
      "Gli indirizzi dei destinatari principali devono essere tanti quanti i destinatari stessi."
    );
  }

  // esattamente uno tra indirizzi e descrizione indirizzi, per i destinatari principali
  if (!!riga.indirizziDestinatariPrincipali === !!riga.descrizioneIndirizziPrincipali) {
    riga.addError(
      "indirizziDestinatariPrincipali",
      "Deve essere presente esattamente uno tra indirizzi e descrizione indirizzi, per i destinatari principali."
    );
    riga.addError(
      "descrizioneIndirizziPrincipali",
      "Deve essere presente esattamente uno tra indirizzi e descrizione indirizzi, per i destinatari principali."
    );
  }

  // TODO (m.bandini): forse da riorganizzare
  // gli indirizzi dei destinatari altri devono essere tanti quanti i destinatari
  if (
    !!riga.indirizziAltriDestinatari &&
    riga.indirizziAltriDestinatari.split("#").length === riga.altriDestinatari.split("#").length
  ) {
    riga.addError(
      "altriDestinatari",
      "Gli indirizzi degli altri destinatari principali devono essere tanti quanti i destinatari stessi."
    );
    riga.addError(
      "indirizziAltriDestinatari",
      "Gli indirizzi dei destinatari principali devono essere tanti quanti i destinatari stessi."
    );
  }

  // esattamente uno tra indirizzi e descrizione indirizzi, per i destinatari altri
  // se ci sono destinatari altri
  if (!!riga.altriDestinatari && !!riga.indirizziAltriDestinatari === !!riga.descrizioneAltriIndirizzi) {
    riga.addError(
      "indirizziAltriDestinatari",
      "Se sono presenti gli altri destinatari, deve essere presente esattamente uno tra indirizzi e descrizione indirizzi."
    );
    riga.addError(
      "descrizioneAltriIndirizzi",
      "Se sono presenti gli altri destinatari, deve essere presente esattamente uno tra indirizzi e descrizione indirizzi."
    );
  }

  // deve essere protocollato da qualcuno
  if (!riga.protocollatoDa) {
    riga.addError("protocollatoDa", 'Il campo "protocollato da" è obbligatorio.');
  }

  // Faccio il check della pec mittente, nel caso in cui ci sia
  if (riga.pecMittente && !rename.test(riga.pecMittente)) {
    riga.addError("pecMittente", 'Il campo "pec mittente" deve contenere un indirizzo mail valido.');
  }

  // almeno uno tra id Fascicolo pregresso e fascicolazione TODO (m.bandini): chiedere se ci possono essere entrambi
  if (!riga.idFascicoloPregresso && !riga.fascicolazione) {
    riga.addError(
      "idFascicoloPregresso",
      'I campi "Id Fascicolo Pregresso" e "fascicolazione" non possono essere entrambi vuoti.'
    );
    riga.addError("fascicolazione", 'I campi "Id Fascicolo Pregresso" e "fascicolazione" non possono essere entrambi vuoti.');
  }

  // TODO (m.bandini): chiedere se va bene saltare i controlli a "classificazione"

  // la visibilità limitata è descritta da un booleano, o è vuota
  // TODO (m.bandini): forse aggiustare tutto in modo che sia davvero un booleano, non una stringa con scritto "true" o "false"
  if (riga.visibilitaLimitata && riga.visibilitaLimitata !== "true" && riga.visibilitaLimitata !== "false") {
    riga.addError("visibilitaLimitata", 'La visibilità limitata va impostata a "true" o "false", oppure lasciata vuota.');
  }

  // il flag "riservato" è descritta da un booleano, o è vuota
  // TODO (m.bandini): forse aggiustare tutto in modo che sia davvero un booleano, non una stringa con scritto "true" o "false"
  if (riga.riservato && riga.riservato !== "true" && riga.riservato !== "false") {
    riga.addError("riservato", 'Il flag "riservato" va impostato a "true" o "false", oppure lasciato vuoto.');
  }

  // TODO (m.bandini): chiedere se va bene saltare i controlli a "Allegati" e "Note"

  // il flag "annullato" è descritta da un booleano, o è vuota
  // TODO (m.bandini): forse aggiustare tutto in modo che sia davvero un booleano, non una stringa con scritto "true" o "false"
  if (riga.annullato && riga.annullato !== "true" && riga.annullato !== "false") {
    riga.addError("annullato", 'Il flag "annullato" va impostato a "true" o "false", oppure lasciato vuoto.');
  }

  // TODO (m.bandini): chiedere se va bene saltare i controlli per "note annullamento"

  // controllo che la data di annullamento sia presente e ben formattata
  if (riga.dataAnnullamento && !isDateValid(riga.dataAnnullamento)) {
    riga.addError("dataAnnullamento", "La data di annullamento deve essere nel formato dd/mm/yyyy.");
  }

  // TODO (m.bandini): cambiare parer in archivio?
  // controllo che la data di invio Parer sia presente e ben formattata
  if (riga.dataInvioConservazione && !isDateValid(riga.dataInvioConservazione)) {
    riga.addError("dataInvioConservazione", "La data di invio al conservatore deve essere nel formato dd/mm/yyyy.");
  }
}
