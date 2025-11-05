import { NextSDRDateInformation } from "@bds/next-sdr";
import { SqlSimilarityContact } from "./SqlSimilarityContact";

export class SqlSimilarityResult {
  field: string;
  contact: SqlSimilarityContact;
  similarity: number;
  distanceLev: number;
  idContact: number;
  foundValue: string;
  nextSdrDateInformation: NextSDRDateInformation = {};
}
