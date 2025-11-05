import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { Azienda } from "../baborg/Azienda";
import { Persona } from "../baborg/Persona";

export class AutorizzatoreModificheDocumentali implements NextSdrEntity {
  id: number;
  idPersona: Persona;
  idAzienda: Azienda;
  email: string;
  dataInserimentoRiga: Date;
  version: string;
  nextSdrDateInformation: NextSDRDateInformation = {
    dataInserimentoRiga: NextSDRDateTypes.ZonedDateTime,
  };
  fk_idAzienda: ForeignKey;
  fk_idPersona: ForeignKey;
}
