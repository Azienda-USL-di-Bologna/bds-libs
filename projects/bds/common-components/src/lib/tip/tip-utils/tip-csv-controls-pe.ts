import { GenericCSVRow, isDateValid } from "./tip-constants";

export function tipCSVControlsPE(riga: GenericCSVRow) {
  // il numero è testo libero, quindi controllo solo che ci sia
  if (!riga.numero) {
    riga.addError("numero", "Il numero di protocollo è obbligatorio.");
  }

  // l'anno deve esserci, ed essere in formato yyyy
  if (!riga.anno) {
    riga.addError("anno", "L'anno è obbligatorio.");
  } else if (riga.anno.length !== 4 || !Number(riga.anno)) {
    riga.addError("anno", "L'anno deve essere in format 'yyyy'.");
  }

  // l'oggetto è testo libero, quindi controllo solo che ci sia
  if (!riga.oggetto) {
    riga.addError("oggetto", "L'oggetto è obbligatorio.");
  }

  // controllo che la data di registrazione sia presente e ben formattata
  if (!isDateValid(riga.dataRegistrazione)) {
    riga.addError("dataRegistrazione", "La data di registrazione deve essere nel formato dd/mm/yyyy.");
  }

  // controllo che la data di arrivo sia presente e ben formattata
  if (!isDateValid(riga.dataArrivo)) {
    riga.addError("dataArrivo", "La data di arrivo deve essere nel formato dd/mm/yyyy.");
  }

  // deve essere protocollato da qualcuno
  if (!riga.protocollatoDa) {
    riga.addError("protocollatoDa", 'Il campo "protocollato da" è obbligatorio.');
  }

  // il mittente è obbligatorio
  if (!riga.mittente) {
    riga.addError("mittente", "Il mittente è obbligatorio.");
  }

  // il mezzo deve essere una tra alcune opzioni, se c'è
  if (riga.mezzo && !new Set(["posta semplice", "raccomandata", "email", "pec"]).has(riga.mezzo)) {
    riga.addError("mezzo", 'Il mezzo può essere vuoto, o uno a scelta tra "posta semplice/raccomandata/email/pec".');
  }

  // controllo che la data di protocollo esterno sia presente e ben formattata
  if (!isDateValid(riga.dataProtocolloEsterno)) {
    riga.addError("dataProtocolloEsterno", "La data di protocollo esterno deve essere nel formato dd/mm/yyyy.");
  }

  // i destinatari interni devono esistere
  if (!riga.destinatariInterniA) {
    riga.addError("destinatariInterniA", 'Il campo "destinatari interni A" è obbligatorio.');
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

  // TODO (m.bandini): chiedere se va bene saltare i controlli a "Allegati", "Collegamento precedente" e "Note"

  // il flag "annullato" è descritta da un booleano, o è vuota
  // TODO (m.bandini): forse aggiustare tutto in modo che sia davvero un booleano, non una stringa con scritto "true" o "false"
  if (riga.annullato && riga.annullato !== "true" && riga.annullato !== "false") {
    riga.addError("annullato", 'Il flag "annullato" va impostato a "true" o "false", oppure lasciato vuoto.');
  }

  // TODO (m.bandini): chiedere se va bene saltare i controlli per "note annullamento"

  // controllo che la data di annullamento sia presente e ben formattata
  if (!isDateValid(riga.dataAnnullamento)) {
    riga.addError("dataAnnullamento", "La data di annullamento deve essere nel formato dd/mm/yyyy.");
  }

  // TODO (m.bandini): cambiare parer in archivio?
  // controllo che la data di invio Parer sia presente e ben formattata
  if (!isDateValid(riga.dataInvioConservazione)) {
    riga.addError("dataInvioConservazione", "La data di invio al Conservatore deve essere nel formato dd/mm/yyyy.");
  }
}
