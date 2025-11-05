import { ForeignKey, NextSDRDateTypes, NextSdrEntity } from "@bds/next-sdr";
import { Archivio } from "./Archivio";
import { Titolo } from "../titolario/Titolo";
import { Persona } from "../baborg/Persona";

export class StoricoClassificazione implements NextSdrEntity {
  id: number;
  idArchvio: Archivio;
  idTitolo: Titolo;
  dataInizio: Date;
  dataFine: Date;
  idPersonaInserente: Persona;
  cambioTitolario: boolean;
  version: string;

  fk_idArchvio: ForeignKey;
  fk_idTitolo: ForeignKey;
  fk_idPersonaInserente: ForeignKey;

  nextSdrDateInformation = {
    dataInizio: NextSDRDateTypes.ZonedDateTime,
    dataFine: NextSDRDateTypes.ZonedDateTime,
  };
}
