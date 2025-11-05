import { NextSdrEntity, ForeignKey, NextSDRDateInformation } from "@bds/next-sdr";
import { MessageAddress } from "./MessageAddress";

export class Address implements NextSdrEntity {
  id: number;
  mailAddress: string;
  originalAddress: string;
  recipientType: string;
  version: string;
  nextSdrDateInformation: NextSDRDateInformation = {};
  messageAddressList: MessageAddress[];
}
