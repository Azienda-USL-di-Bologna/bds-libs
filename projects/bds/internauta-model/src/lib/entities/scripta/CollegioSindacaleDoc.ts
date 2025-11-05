import { NextSdrEntity, NextSDRDateTypes } from "@bds/next-sdr";
import { CollegioSindacale } from "./CollegioSindacale";
import { Doc } from "./Doc";

export class CollegioSindacaleDoc implements NextSdrEntity {
  id: number;
  idDoc: Doc;
  idCollegioSindacale: CollegioSindacale;
  nextSdrDateInformation = {};
}
