import { NextSDRDateInformation, NextSDRDateTypes, NextSdrEntity } from "@bds/next-sdr";
import { Pec } from "../../baborg/Pec";
import { Applicazione } from "../../configurazione/Applicazione";

export class OutboxLite implements NextSdrEntity {
  id: number;
  idPec: Pec;
  ignore: boolean;
  idApplicazione: Applicazione;
  externalId: string;
  inserted: Date;
  subject: string;
  toAddresses: string[];
  ccAddresses: string[];
  hiddenRecipients: boolean;
  createTime: Date;
  updateTime: Date;
  attachmentsNumber: number;
  attachmentsName: string[];
  body: string;
  nextSdrDateInformation: NextSDRDateInformation = {
    inserted: NextSDRDateTypes.ZonedDateTime,
    createTime: NextSDRDateTypes.ZonedDateTime,
    updateTime: NextSDRDateTypes.ZonedDateTime,
  };
}
