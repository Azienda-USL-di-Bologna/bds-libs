import { NextSdrEntity } from "@bds/next-sdr";

export class SupportedFile implements NextSdrEntity {
  id: number;
  mimeType: string;
  estensione: string;
  convertibilePdf: boolean;
  anteprimaOriginale: boolean;
  idAziende: number[];
  note: string;
  nextSdrDateInformation = {};
}
