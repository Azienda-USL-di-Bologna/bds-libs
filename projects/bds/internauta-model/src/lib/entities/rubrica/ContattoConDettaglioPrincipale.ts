import { NextSdrEntity, ForeignKey, NextSDRDateInformation } from "@bds/next-sdr";
import { GruppiContatti } from "./GruppiContatti";
import { Telefono } from "./Telefono";
import { Email } from "./Email";
import { Indirizzo } from "./Indirizzo";
import { Utente } from "../baborg/Utente";
import { Persona } from "../baborg/Persona";
import { Struttura } from "../baborg/Struttura";
import { DettaglioContatto, TipoDettaglio } from "./DettaglioContatto";
import { PermessoEntitaStoredProcedure } from "../transient/PermessoEntitaStoredProcedure";
import { Contatto, GroupContactsListTransient } from "./Contatto";

export class ContattoConDettaglioPrincipale implements NextSdrEntity {
  id: number;
  descrizione: string;
  cognome: string;
  nome: string;
  titolo: string;
  codiceFiscale: string;
  ragioneSociale: string;
  partitaIva: string;
  tipo: string;
  categoria: string;
  idUtenteCreazione: Utente;
  idPersonaCreazione: Persona;
  idAziende: number[];
  idEsterno: string;
  provenienza: string;
  daVerificare: boolean;
  protocontatto: boolean;
  modificabile: boolean;
  eliminato: boolean;
  riservato: boolean;
  contattoErrato: string;
  tscol: string;
  ranking: number;
  version: string;
  idDettaglio: number;
  dettaglioDescrizione: string;
  eliminatoDettaglio: boolean;
  principaleDettaglio: boolean;
  tipoDettaglio: string;
  tscolDettaglio: string;
  versionDettaglio: string;
  idContattoEsternoDettaglio: number;
  domicilioDigitale: boolean;
  nextSdrDateInformation: NextSDRDateInformation = {};

  contattiFigliList: Contatto[];
  idContattoPadre: Contatto;
  gruppiDelContattoList: GruppiContatti[];
  contattiDelGruppoList: GruppiContatti[];

  contattiDelGruppoListTransient: GroupContactsListTransient[];

  telefonoList: Telefono[];
  emailList: Email[];
  indirizziList: Indirizzo[];
  idStruttura: Struttura;
  idPersona: Persona;

  dettaglioContattoList: DettaglioContatto[];

  permessiContatto: PermessoEntitaStoredProcedure[];

  fk_idContattoPadre: ForeignKey;
  fk_idPersonaCreazione: ForeignKey;
  fk_idUtenteCreazione: ForeignKey;
  fk_contattiFigliList: ForeignKey;
  fk_gruppiDelContattoList: ForeignKey;
  fk_contattiDelGruppoList: ForeignKey;
  fk_telefonoList: ForeignKey;
  fk_emailList: ForeignKey;
  fk_indirizziList: ForeignKey;
  fk_idStruttura: ForeignKey;
  fk_idPersona: ForeignKey;
  fk_dettaglioContattoList: ForeignKey;
}
