import { GenericCSVRow, isDateValid } from "./tip-constants";

const reNN = /[\d]+/;

export function tipCSVControlsArchivi(riga: GenericCSVRow) {
  // il numero deve essere vuoto
  if (riga.numero) {
    riga.addError("numero", 'Il campo "numero" deve restare vuoto, perché verrà generato dalla procedura di importazione.');
  }

  // l'oggetto deve essere vuoto
  if (riga.oggetto) {
    riga.addError("oggetto", 'Il campo "oggetto" deve restare vuoto, perché verrà generato dalla procedura di importazione.');
  }

  // controllo che la data di registrazione sia presente e ben formattata
  if (!isDateValid(riga.dataRegistrazione)) {
    riga.addError("dataRegistrazione", "La data di registrazione deve essere nel formato dd/mm/yyyy.");
  }

  // l'id fascicolo pregresso è obbligatorio
  if (!riga.idFascicoloPregresso) {
    riga.addError("idFascicoloPregresso", "L'id fascicolo pregresso è obbligatorio.");
  }

  // il nome è obbligatorio
  if (!riga.nome) {
    riga.addError("nome", "Il nome è obbligatorio.");
  }

  // il tipo ha tre opzioni possibili
  if (riga.tipo !== "affare" && riga.tipo !== "attività" && riga.tipo !== "procedimento") {
    riga.addError("tipo", 'Il campo "tipo" ha le opzioni "affare", "attività", "procedimento".');
  }

  // categoria deve essere NN
  if (riga.categoria.length > 2 || !reNN.test(riga.categoria)) {
    riga.addError("categoria", "La categoria deve essere formata da due cifre.");
  }

  // classe deve essere NN
  if (riga.classe && (riga.classe.length > 2 || !reNN.test(riga.classe))) {
    riga.addError("classe", "La classe deve essere formata da due cifre, se presente.");
  }

  // sottoclasse deve essere NN
  if (riga.sottoclasse && (riga.sottoclasse.length > 2 || !reNN.test(riga.sottoclasse))) {
    riga.addError("sottoclasse", "La sottoclasse deve essere formata da due cifre, se presente.");
  }

  // TODO (m.bandini): chiedere se "aperto da" va saltato

  // responsabile è obbligatorio
  if (!riga.responsabile) {
    riga.addError("responsabile", "Il responsabile è obbligatorio.");
  }

  // TODO (m.bandini): chiedere/vedere come fare la struttura responsabile

  // vicario è obbligatorio
  if (!riga.vicario) {
    riga.addError("vicario", "Il vicario è obbligatorio.");
  }

  // controllo che la data di chiusura ben formattata, se presente
  if (riga.dataChiusura && !isDateValid(riga.dataChiusura)) {
    riga.addError("dataChiusura", "La data di chiusura deve essere nel formato dd/mm/yyyy, se presente.");
  }

  // TODO (m.bandini): chiedere/vedere come fare il collegamento

  // TODO (m.bandini): chiedere delucidazioni su sottofascicoli/inserti

  // TODO (m.bandini): chiedere se va bene saltare i controlli a "Note" e "descrizione"
}
