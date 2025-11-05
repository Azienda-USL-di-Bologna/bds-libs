import { NextSDRDateInformation, NextSdrEntity } from "@bds/next-sdr";

export class AziendaParametriJson implements NextSdrEntity {
  basePath: string;
  entityId: string;
  descBreve: string;
  loginPath: string;
  logoutUrl: string;
  mailParams: MailParams;
  mongoParams: MongoParams;
  dbConnParams: DbConnParams;
  loginDBField: string;
  shalboApiUrl: string;
  loginSSOField: string;
  InternetBasePath: string;
  masterchefParams: MasterChefParmas;
  InternetLogoutUrl: string;
  loginDBFieldBaborg: string;
  babelSuiteWebApiUrl: string;
  babelSuiteBdsToolsUrl: string;
  crossLoginUrlTemplate: string;
  simpleCrossLoginUrlTemplate: string;

  nextSdrDateInformation: NextSDRDateInformation = {};
}

export class MailParams implements NextSdrEntity {
  mailServerSmtpUrl: string;
  mailServerSmtpPort: number;
  mailFrom: string;
  sslAuth: boolean = false;
  username: string;
  password: string;

  nextSdrDateInformation: NextSDRDateInformation = {};
}

export class DbConnParams implements NextSdrEntity {
  jdbcUrl: string;
  password: string;
  username: string;
  driverClass: string;
  maximumPoolSize: number;
  leakDetectionThreshold: string;
  codiceAzienda: string;

  nextSdrDateInformation: NextSDRDateInformation = {};
}

export class MongoParams implements NextSdrEntity {
  connectionString: string;
  root: string;

  nextSdrDateInformation: NextSDRDateInformation = {};
}

export class MasterChefParmas implements NextSdrEntity {
  redisHost: string;
  redisPort: number;
  inQueue: string;

  nextSdrDateInformation: NextSDRDateInformation = {};
}
