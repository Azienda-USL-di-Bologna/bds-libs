import { NextSdrEntity, ForeignKey, NextSDRDateTypes } from "@bds/next-sdr";
import { Persona } from "../baborg/Persona";
import { ArchivioDetail } from "./ArchivioDetail";

export class ArchivioRecente implements NextSdrEntity {
  id: number;
  idArchivio: ArchivioDetail;
  idPersona: number;
  dataRecentezza: Date;
  version: string;
  fk_idPersona: ForeignKey;
  fk_idArchivio: ForeignKey;
  nextSdrDateInformation = {
    dataRecentezza: NextSDRDateTypes.ZonedDateTime,
  };
}
