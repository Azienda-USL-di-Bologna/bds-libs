import { NextSDRDateInformation } from "@bds/next-sdr";
import { Contatto } from "./Contatto";
export class GruppoCSV extends Contatto {
  contattiContenuti: Contatto[];
  nextSdrDateInformation: NextSDRDateInformation = {};
}
