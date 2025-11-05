import { NextSdrEntity, ForeignKey, NextSDRDateInformation, NextSDRDateTypes } from "@bds/next-sdr";
import { Persona } from "./Persona";
import { Ruolo } from "./Ruolo";
import { Azienda } from "./Azienda";
import { PermessoEntitaStoredProcedure } from "../transient/PermessoEntitaStoredProcedure";
import { UtenteStruttura } from "./UtenteStruttura";

export class Utente implements NextSdrEntity {
  id: number;
  username: string;
  fax: string;
  dominio: string;
  email: string;
  emails: string[];
  attivo: boolean;
  telefono: string;
  passwordHash: boolean;
  omonimia: boolean;
  bitRuoli: number;
  idInquadramento: number;
  idRuoloAziendale: number;
  idPersona: Persona;
  idAzienda: Azienda;
  aziende: Azienda[]; // nel caso del loggedUser è un lista di projection CustomAziendaLogin
  aziendeAttive: Azienda[];
  version: string;
  dataSpegnimento: Date;
  nextSdrDateInformation: NextSDRDateInformation = {
    dataSpegnimento: NextSDRDateTypes.ZonedDateTime,
  };

  utenteStrutturaList: UtenteStruttura[];

  fk_idAzienda: ForeignKey;
  fk_idPersona: ForeignKey;
  fk_pecUtenteList: ForeignKey;
  fk_utenteStrutturaList: ForeignKey;

  // CAMPI TRANSIENT
  permessiDiFlusso: PermessoEntitaStoredProcedure[];
  permessiFilteredByAdditionalData: PermessoEntitaStoredProcedure[];
  ruoli: Ruolo[];
  struttureDelSegretario: number[];

  // contiene la mappa dei ruoli per i vari moduli applicativi (la chiave è il modulo, il valore sono i ruoli relativi a quel modulo)
  mappaRuoli: { [key: string]: Ruolo[] };

  /**
   * tutti i ruoli di tutte le aziende della persona dell'utente, divisi per interaziendali e aziendali.
   * mappa in cui la chiave è il codiceAzienda e il valore la lista dei codici ruolo per quell'azienda
   * nel caso dei ruoli interaziendali la chiave è 'interaziendali'
   */
  ruoliUtentiPersona: any;
  utenteReale: Utente;
  permessiDiFlussoByCodiceAzienda: any;
  permessiGediByCodiceAzienda: Map<String, PermessoEntitaStoredProcedure[]>;
  // campo in CustomUtenteLogin
  aziendaLogin: Azienda; // è in realtà la projection CustomAziendaLogin

  // CAMPI TRANSIENT NON PRESENTI NELL'ENTITA' BACKEND
  hasPermessoAvatar: boolean;

  codiciAziendeWherePersonaIsResponsabile: string[];
  codiciAziendeWherePersonaIsResponsabileOrDelegatoDiResponsabile: string[];
}
