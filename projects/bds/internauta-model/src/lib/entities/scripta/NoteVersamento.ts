import { ForeignKey, NextSDRDateInformation, NextSDRDateTypes, NextSdrEntity } from "@bds/next-sdr";
import { Persona } from "../baborg/Persona";
import { Doc } from "./Doc";

export class NoteVersamento implements NextSdrEntity {
  id: number;
  nota: string;
  dataInserimento: Date;
  idPersona: Persona;
  fk_idPersona: ForeignKey;
  fk_idDoc: ForeignKey;
  idDoc: Doc;
  version: string;
  nextSdrDateInformation: NextSDRDateInformation = {
    dataInserimento: NextSDRDateTypes.ZonedDateTime,
  };
}
