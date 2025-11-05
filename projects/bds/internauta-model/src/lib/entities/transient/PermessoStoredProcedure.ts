import { NextSDRDateInformation, NextSDRDateTypes } from "@bds/next-sdr";
import { EntitaStoredProcedure } from "./EntitaStoredProcedure";

export class PermessoStoredProcedure {
  id: number;
  soggetto: EntitaStoredProcedure;
  oggetto: EntitaStoredProcedure;
  predicato: string;
  propaga_soggetto: boolean;
  propaga_oggetto: boolean;
  virtuale: boolean;
  virtuale_oggetto: boolean;
  data_inserimento_riga: Date;
  data_ultima_modifica: Date;
  origine_permesso: string;
  id_permesso_bloccato: number;
  permesso_bloccato: PermessoStoredProcedure;
  attivo_dal: Date;
  attivo_al: Date;
  entita_veicolante: EntitaStoredProcedure;
  nextSdrDateInformation: NextSDRDateInformation = {
    attivo_al: NextSDRDateTypes.LocalDateTime,
    attivo_dal: NextSDRDateTypes.LocalDateTime,
    data_inserimento_riga: NextSDRDateTypes.LocalDateTime,
    data_ultima_modifica: NextSDRDateTypes.LocalDateTime,
  };
}
