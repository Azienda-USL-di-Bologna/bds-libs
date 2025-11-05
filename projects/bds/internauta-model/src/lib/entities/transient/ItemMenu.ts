import { NextSDRDateInformation } from "@bds/next-sdr";

export class ItemMenu {
  id: number;
  descrizione: string;
  openCommand: string;
  icona: string;
  children: ItemMenu[];
  commandType: string;
  urlGenerationStrategy: string;
  nextSdrDateInformation: NextSDRDateInformation = {};
}

export const CommandType = {
  ROUTING: "ROUTING",
  COMPONENT: "COMPONENT",
  URL: "URL",
};
