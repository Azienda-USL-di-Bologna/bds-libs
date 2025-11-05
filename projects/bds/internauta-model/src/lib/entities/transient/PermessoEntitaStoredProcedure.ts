import { EntitaStoredProcedure } from "./EntitaStoredProcedure";
import { CategoriaPermessiStoredProcedure } from "./CategoriaPermessiStoredProcedure";
import { NextSDRDateInformation } from "@bds/next-sdr";

export class PermessoEntitaStoredProcedure {
  soggetto: EntitaStoredProcedure;
  oggetto: EntitaStoredProcedure;
  categorie: CategoriaPermessiStoredProcedure[];
  derivati: PermessoEntitaStoredProcedure[];
  nextSdrDateInformation: NextSDRDateInformation = {};
}
