import { NextSDRDateInformation, NextSdrEntity } from "@bds/next-sdr";
import { TipoArchivio } from "./Archivio";

export class TipoArchivioDaMostrare implements NextSdrEntity {
  id: number;
  tipoArchivio: TipoArchivio
  idAziende: number[];
  descrizione: string;
  version: string;
  nextSdrDateInformation: NextSDRDateInformation = {};
}