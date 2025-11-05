import { NextSdrEntity, ForeignKey, NextSDRDateInformation } from "@bds/next-sdr";
import { GruppiContatti } from "./GruppiContatti";
import { Telefono } from "./Telefono";
import { Email } from "./Email";
import { Indirizzo } from "./Indirizzo";
import { Utente } from "../baborg/Utente";
import { Persona } from "../baborg/Persona";
import { Struttura } from "../baborg/Struttura";
import { DettaglioContatto } from "./DettaglioContatto";
import { PermessoEntitaStoredProcedure } from "../transient/PermessoEntitaStoredProcedure";

export class Contatto implements NextSdrEntity {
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
  contattiConDomiciliDigitaliModificati: Contatto[];
  tscol: string;
  ranking: number;
  version: string;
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

export enum CategoriaContatto {
  PERSONA = "PERSONA",
  STRUTTURA = "STRUTTURA",
  ESTERNO = "ESTERNO",
  GRUPPO = "GRUPPO",
}

export enum TipoContatto {
  ORGANIGRAMMA = "ORGANIGRAMMA",
  PERSONA_FISICA = "PERSONA_FISICA",
  AZIENDA = "AZIENDA",
  PUBBLICA_AMMINISTRAZIONE_ITALIANA = "PUBBLICA_AMMINISTRAZIONE_ITALIANA",
  PUBBLICA_AMMINISTRAZIONE_ESTERA = "PUBBLICA_AMMINISTRAZIONE_ESTERA",
  VARIO = "VARIO",
  FORNITORE = "FORNITORE",
  TERZO_SETTORE = "TERZO_SETTORE",
}

export enum ProvenienzaContattoEnum {
  IPA = "IPA",
  ribaltorg_persone = "Organigramma Babel",
  ribaltorg_strutture = "Organigramma Babel",
  rubrica = "Rubrica",
  oldrubrica = "Vecchia rubrica",
  rubricaCSV = "Rubrica CSV",
  baborg = "Organigramma Babel",
  trigger_contatto_from_struttura = "Automatismo Babel",
  GAAC = "GAAC",
  InternautaBridge = "Internauta Bridge",
  INTERNO = "Interno",
}

export interface GroupContactsListTransient {
  idGroup: number;
  address: DettaglioContatto;
  contact: Contatto;
}
