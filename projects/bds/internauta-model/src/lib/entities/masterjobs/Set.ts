import { NextSDRDateTypes, NextSdrEntity } from "@bds/next-sdr";

export class Set implements NextSdrEntity {
  id: number;

  nextSdrDateInformation = {};
}

export enum SetPriority {
  NORMAL = "NORMAL",
  HIGH = "HIGH",
  HIGHEST = "HIGHEST",
}
