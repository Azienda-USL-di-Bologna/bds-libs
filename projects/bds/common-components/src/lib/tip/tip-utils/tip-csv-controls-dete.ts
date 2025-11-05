import { GenericCSVRow, isDateValid, isEmailValid } from "./tip-constants";

export function tipCSVControlsDete(riga: GenericCSVRow) {
  if (!riga.numero) {
    riga.addError("Numero", "Il numero di protocollo è obbligatorio.");
  }

  if (!riga.anno) {
    riga.addError("Anno", "L'anno è obbligatorio.");
  } else if (riga.anno.length !== 4 || !Number(riga.anno)) {
    riga.addError("Anno", "L'anno deve essere in format 'yyyy'.");
  }

  if (!riga.oggetto) {
    riga.addError("Oggetto", "L'oggetto è obbligatorio.");
  }

  if (!riga.dataAdozione) {
    riga.addError("Data di Adozione", "La data di adozione è obbligatoria.");
  }

  if (!isDateValid(riga.dataAdozione)) {
    riga.addError("Data di Adozione", "Formato errato. Il formato corretto è: dd/mm/yyyy");
  }

  for (const email of riga.indirizziDestinatariEsterni.split("#")) {
    if (!isEmailValid(email)) {
      riga.addError("Indirizzi Destinatari Esterni", "Formato email errato.");
      break;
    }
  }

  if (!/^(#?[\w\s'])+$/.test(riga.nomiDestinatariEsterni)) {
    riga.addError("Nomi Destinatari Esterni", "Formato errato.");
  }

  /*
    if (!checkCorrispondenzaStruttura(riga.adottatoDa)) {

    }
    
    if (!checkCorrispoindenzaLDAP(riga.firmatario)) {
        
    }
    
    if (!checkCorrispoindenzaLDAP(riga.pareri)) {
        
    }
    
    if (!checkCorrispoindenzaLDAP(riga.redattore)) {
        
    }
    
    if (!checkCorrispoindenzaLDAP(riga.visto)) {
        
    }
    */

  if ((riga.idFascicoloPregresso && riga.fascicolazione) || !(riga.idFascicoloPregresso || riga.fascicolazione)) {
    riga.addError("ID Fascicolo Pregresso", "Un (e un solo) campo tra ID Fascicolo Pregresso e Fascicolazione è obbligatorio.");
  }

  if (riga.idFascicoloPregresso && !/^\d+#\d+$/.test(riga.idFascicoloPregresso)) {
    riga.addError("ID Fascicolo Pregresso", "Formato errato. Il formato corretto è: id_fascicolo3#id_insert2_1");
  }

  if (riga.fascicolazione && !/^(\d+-?){3}\/\d{4}(#(\d+-?){3}\/\d{4})*$/.test(riga.fascicolazione)) {
    riga.addError(
      "Fascicolazione",
      "Formato errato. Il formato corretto è: num_fasc-num_sotto-num_insert/anno#num_fasc-num_sotto-num_insert/anno"
    );
  }

  if (!/^([\w\s]+)(\/[\w\s]+){0,2}(#([\w\s]+)(\/[\w\s]+){0,2})*$/.test(riga.classificazione)) {
    riga.addError("Classificazione", "Formato errato. Il formato corretto è: CAT1/CLASS1/SOTTOCLASS2#CAT2#CAT1/CLAS3");
  }

  if (!/^[\w\s:\\]+\/[\w\s:\\]+(#[\w\s:\\]+\/[\w\s:\\]+)*$/.test(riga.allegati)) {
    riga.addError(
      "Allegati",
      "Formato errato. Il formato corretto è: path_allegato1/nomeallegato1#path_allegato2/nomeallegato2#path_allegato3/nomeallegato3"
    );
  }

  if (riga.dataInizio && !isDateValid(riga.dataInizio)) {
    riga.addError("Data Inizio", "Formato errato. Il formato corretto è: dd/mm/yyyy");
  }

  if (riga.dataFine && !isDateValid(riga.dataFine)) {
    riga.addError("Data Fine", "Formato errato. Il formato corretto è: dd/mm/yyyy");
  }

  if (!/^\d{4}$/.test(riga.annoPubblicazione)) {
    riga.addError("Anno Pubblicazione", "Formato errato. Il formato corretto è: dd/mm/yyyy");
  }

  if (riga.conservato !== "true" && riga.conservato !== "false") {
    riga.addError("Conservato", "Formato errato. Il formato corretto è: true/false");
  }

  if (!/^\d+\/\d{4}$/.test(riga.collegamentoPrecedente)) {
    riga.addError("Collegamento Precedente", "Formato errato. Il formato corretto è: numero/yyyy");
  }

  if (riga.annullato !== "true" && riga.annullato !== "false") {
    riga.addError("Annullato", "Formato errato. Il formato corretto è: true/false");
  }

  if (riga.dataAnnullamento && !isDateValid(riga.dataAnnullamento)) {
    riga.addError("Data Annullamento", "Formato errato. Il formato corretto è: dd/mm/yyyy");
  }

  if (riga.dataInvioConservazione && !isDateValid(riga.dataInvioConservazione)) {
    riga.addError("Data Invio al Conservatore", "Formato errato. Il formato corretto è: dd/mm/yyyy");
  }
}
