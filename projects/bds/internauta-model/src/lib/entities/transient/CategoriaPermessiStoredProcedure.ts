import { NextSDRDateInformation } from "@bds/next-sdr";
import { PermessoStoredProcedure } from "./PermessoStoredProcedure";

export class CategoriaPermessiStoredProcedure {
  ambito: string;
  tipo: string;
  permessi: PermessoStoredProcedure[];
  nextSdrDateInformation: NextSDRDateInformation = {};
}
