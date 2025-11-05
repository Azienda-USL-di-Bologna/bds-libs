import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";

import { ParametriAzienda } from "../definitions";
import { RibaltoneDaLanciare } from "../ribaltone-utils/RibaltoneDaLanciare";

export class Azienda implements NextSdrEntity {
  id: number;
  path: string[];
  nome: string;
  parametri: string;
  parametriMap: any;
  descrizione: string;
  codice: string;
  schemaGru: string;
  aoo: string;
  codiceRegione: string;
  idAziendaGru: number;
  ribaltaInternauta: boolean;
  ribaltaArgo: boolean;
  ribaltoneDaLanciareList: RibaltoneDaLanciare[];

  fk_strutturaSet: ForeignKey;
  fk_idpEntityIdSet: ForeignKey;
  fk_pecSet: ForeignKey;
  fk_utenteSet: ForeignKey;
  version: string;

  urlCommands: any; // valorizzato quando stiamo usando la projection CustomAziendaLogin

  //adesso per accedere al valore di parametriAzienda si può fare azienda.parametriAzienda?.<nomeParametro>
  //oppure usando l'enum ParametriAziendaKey:
  //ad esempio per accedere al valore di firmaRemotaConfiguration:
  // azienda.parametriAzienda?.[ParametriAziendaKey.FirmaRemotaConfiguration] oppure azienda.parametriAzienda?.firmaRemotaConfiguration
  parametriAzienda: ParametriAzienda; // valorizzato quando stiamo usando la projection CustomAziendaLogin

  nextSdrDateInformation: NextSDRDateInformation = {};
}
