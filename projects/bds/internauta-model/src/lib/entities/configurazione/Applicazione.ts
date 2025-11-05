import { ForeignKey, NextSDRDateInformation, NextSdrEntity } from "@bds/next-sdr";
import { Attivita } from "../scrivania/Attivita";
import { AttivitaFatta } from "../scrivania/AttivitaFatta";
import { Menu } from "../scrivania/Menu";

export class Applicazione implements NextSdrEntity {
  id: string;
  nome: string;
  baseUrl: string;
  indexPage: string;
  attivitaList: Attivita[];
  attivitaFattaList: AttivitaFatta[];
  menuList: Menu[];
  urlGenerationStrategy: string;

  version: string;
  nextSdrDateInformation: NextSDRDateInformation = {};
  fk_attivitaList: ForeignKey;
  fk_attivitaFattaList: ForeignKey;
  fk_menuList: ForeignKey;
}

export const UrlsGenerationStrategy = {
  TRUSTED_URL_WITH_CONTEXT_INFORMATION: "TRUSTED_URL_WITH_CONTEXT_INFORMATION",
  TRUSTED_URL_WITHOUT_CONTEXT_INFORMATION: "TRUSTED_URL_WITHOUT_CONTEXT_INFORMATION",
  RELATIVE_WITH_CONTEXT_INFORMATION: "RELATIVE_WITH_CONTEXT_INFORMATION",
  RELATIVE_WITHOUT_CONTEXT_INFORMATION: "RELATIVE_WITHOUT_CONTEXT_INFORMATION",
  ABSOLUTE_WITH_CONTEXT_INFORMATION: "ABSOLUTE_WITH_CONTEXT_INFORMATION",
  ABSOLUTE_WITHOUT_CONTEXT_INFORMATION: "ABSOLUTE_WITHOUT_CONTEXT_INFORMATION",
};

export enum Applicazioni {
  scrivania = "scrivania",
  babel = "babel",
  deli = "deli",
  dete = "dete",
  procton = "procton",
  verba = "verba",
  ribaltorg = "ribaltorg",
  pecg = "pecg",
  gedi = "gediInt",
  baborg = "baborg",
  gipi = "gipi",
  shpeck = "shpeck",
  firmone = "firmone",
  myaliseo = "myaliseo",
  rubrica = "rubrica",
  scripta = "scripta",
  ngipi = "ngipi",
  sai = "sai",
  albi = "albi",
}
