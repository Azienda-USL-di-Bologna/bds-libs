export const LOCALHOST_PORT = "10005";

export enum BaseUrlType {
  Baborg,
  Messaggero,
  Permessi,
  Login,
  PassTokenGenerator,
  LogoutApi,
  Logout,
  RefreshSessionInternauta,
  RibaltoneOld,
  Ribaltone,
  RibaltoneUtils,
  RibaltoneDati,
  Configurazione,
  Shpeck,
  ShpeckCommonParameters,
  ConfigurazioneImpostazioniApplicazioni,
  Intimus,
  Rubrica,
  Scrivania,
  ScrivaniaCommonParameters,
  Tools,
  Scripta,
  Logs,
  Titolario,
  // firma
  FirmaRemotaAruba,
  FirmaJNJ,
  Versatore,
  Tip,
  Lotti,
  Masterjobs,
  Registri,
  Validator,
}

export const BaseUrls: Map<BaseUrlType, string> = new Map<BaseUrlType, string>([
  [BaseUrlType.Baborg, "/internauta-api/resources/baborg"],
  [BaseUrlType.Messaggero, "/internauta-api/resources/messaggero"],
  [BaseUrlType.Permessi, "/internauta-api/resources/permessi"],
  [BaseUrlType.Login, "/internauta-api/login"],
  [BaseUrlType.PassTokenGenerator, "/internauta-api/login/passtoken"],
  [BaseUrlType.LogoutApi, "/internauta-api/logout"],
  [BaseUrlType.RefreshSessionInternauta, "/internauta-api/refresh"],
  [BaseUrlType.Logout, "/Shibboleth.sso/Logout"],
  [BaseUrlType.Ribaltone, "/internauta-api/resources/ribaltone"],
  [BaseUrlType.RibaltoneUtils, "/internauta-api/resources/ribaltoneutils"],
  [BaseUrlType.RibaltoneDati, "/internauta-api/resources/ribaltonedati"],
  [BaseUrlType.Configurazione, "/internauta-api/resources/configurazione"],
  [BaseUrlType.Shpeck, "/internauta-api/resources/shpeck"],
  [BaseUrlType.ShpeckCommonParameters, "/internauta-api/resources/shpeck/getShpeckCommonParameters"],
  [
    BaseUrlType.ConfigurazioneImpostazioniApplicazioni,
    "/internauta-api/resources/configurazione/custom/setImpostazioniApplicazioni",
  ],
  [BaseUrlType.Intimus, ""],
  [BaseUrlType.Rubrica, "/internauta-api/resources/rubrica"],
  [BaseUrlType.Scrivania, "/internauta-api/resources/scrivania"],
  [BaseUrlType.ScrivaniaCommonParameters, "/internauta-api/resources/scrivania/getScrivaniaCommonParameters"],
  [BaseUrlType.Tools, "/internauta-api/resources/tools"],
  [BaseUrlType.Scripta, "/internauta-api/resources/scripta"],
  [BaseUrlType.Logs, "/internauta-api/resources/logs"],
  [BaseUrlType.Titolario, "/internauta-api/resources/titolario"],
  // firma
  [BaseUrlType.FirmaRemotaAruba, "/firma-api/remota/aruba"],
  [BaseUrlType.FirmaJNJ, "/firma-api/jnj"],
  [BaseUrlType.Versatore, "/internauta-api/resources/versatore"],
  [BaseUrlType.Tip, "/internauta-api/resources/tip"],
  [BaseUrlType.Lotti, "/internauta-api/resources/lotti"],
  [BaseUrlType.Masterjobs, "/masterjobs-api/resources/masterjobs"],
  [BaseUrlType.Validator, "/firma-api/validator"],
]);

export function getInternautaUrl(type: BaseUrlType): string {
  if (!BaseUrls.has(type)) {
    throw new Error("Failed to obtain internauta url, type does not exists!");
  }

  let port;
  const wl = window.location;
  if (wl.hostname === "localhost" && type === BaseUrlType.Intimus) {
    return "https://gdml.internal.ausl.bologna.it";
  }
  // if (type === BaseUrlType.Intimus) {
  //     port = INTIMUS_LOCALHOST_PORT;
  // } else {
  //     port = LOCALHOST_PORT;
  // }
  if (wl.hostname === "localhost") {
    port = LOCALHOST_PORT;
  } else {
    port = wl.port;
  }

  const out: string = wl.protocol + "//" + wl.hostname + ":" + port + BaseUrls.get(type);

  // console.log(out);

  return out;
}
