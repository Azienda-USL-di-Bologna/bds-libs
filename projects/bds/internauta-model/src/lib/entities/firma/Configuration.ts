import { Provider } from "./Provider";

export class Configuration {
  hostId: string;
  provider: Provider;
  internalCredentialsManager: boolean;
  params: string;
  descrizione: string;
}
