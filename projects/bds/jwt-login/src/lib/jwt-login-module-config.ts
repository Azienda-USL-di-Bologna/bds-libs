import { LogoutType } from "./session-manager";
/**
 * parametri del modulo
 */
export interface JWTModuleConfig {
  loginURL?: string; // URL di login completo
  /**
   * URL di login relativo (solo la parte finale).
   * Se passato, l'URL sarà concatenatocalcolato prendendo la parte iniziale dell'indirizzo dell'applicazione
   */
  relativeURL?: string;

  /**
   * URL della servlet che genera il passToken
   */
  passTokenGeneratorURL: string;

  /**
   * url della servlet che viene chiamata dall'applicazione principale per indicare al backend che non si è in IDLE
   */
  refreshSessionInternautaUrl: string;

  /**
   * url della servlet che si occupa di settare le impostazioni dell'applicazione
   */
  setImpostazioniApplicazioniUrl?: string;

  /**
   * imposta il nome di rotta del componente di login
   */
  loginComponentRoute: string;

  /**
   * imposta il nome di rotta del componente da mostrare quando viene effettuato il logout.
   * Se settato non verrà effettuato nessun redirect
   */
  loggedOutComponentRoute?: string;

  /**
   * imposta il nome di rotta del componente di home; se l'utente richiede la pagina di login ma è già loggato deve
   * essere reindirizzato al componente di login
   */
  homeComponentRoute: string;

  /**
   * numero della porta quando si è in localhost
   */
  localhostPort: string;

  /**
   * id dell'applicazione
   */
  applicazione: string;

  /**
   * rotta in cui redirigere dopo il logout (e successivo re-login). Viene ignorato se è passato il parametro loggedOutComponentRoute
   */
  logoutRedirectRoute?: string;

  /**
   * indica se è l'applicazione principale, cioè quella da cui si aprono le altre e che controllerà il logout.
   * Teoricamente dovrebbe sembre essere true per la scrivania internauta e false per le altre
   */
  mainApp: boolean;

  /**
   * url al quale l'applicazione verrà rediretta al logout che arriva come conseguienza del logout della scrivania
   */
  // eventLogoutRedirectUrl: string;

  /**
   * tipologia di logout: SSO oppure locale
   */
  logoutType: LogoutType;

  /**
   * secondi dopo i quali la sessione scade e viene effettuato il logout automatico. Passare 0 per non abilitarlo
   */
  sessionExpireSeconds?: number;

  /**
   * secondi dopo i quali viene rinfrescata le sessione sul server di SSO. Passare 0 per non rinfrescarlo mai
   */
  pingInterval: number;
}
