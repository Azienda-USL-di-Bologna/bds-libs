import { NextSDRDateInformation } from "@bds/next-sdr";
import { SqlSimilarityResult } from "./SqlSimilarityResult";

export class SqlSimilarityResults {
  emailList: SqlSimilarityResult[];
  indirizzo: SqlSimilarityResult[];
  codiceFiscale: SqlSimilarityResult[];
  cognomeAndNome: SqlSimilarityResult[];
  partitaIva: SqlSimilarityResult[];
  nextSdrDateInformation: NextSDRDateInformation = {};
}
