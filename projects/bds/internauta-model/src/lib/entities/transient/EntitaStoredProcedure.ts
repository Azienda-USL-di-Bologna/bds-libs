import { NextSDRDateInformation } from "@bds/next-sdr";

export class EntitaStoredProcedure {
  id_provenienza: number;
  schema: string;
  table: string;
  descrizione: string;
  additionalData: string;
  nextSdrDateInformation: NextSDRDateInformation = {};
}
