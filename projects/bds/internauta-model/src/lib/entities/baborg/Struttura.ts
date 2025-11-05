import { NextSdrEntity, ForeignKey, NextSDRDateTypes, NextSDRDateInformation } from "@bds/next-sdr";
import { Azienda } from "./Azienda";
import { Contatto } from "../rubrica/Contatto";
import { AttributiStruttura } from "./AttributiStruttura";
import { StrutturaUnificata } from "./StrutturaUnificata";

export class Struttura implements NextSdrEntity {
  id: number;
  codice: number;
  idCasella: number;
  idCasellaPadre: number;
  nome: string;
  attiva: boolean;
  dislocazione: string;
  spettrale: boolean;
  codiceDislocazione: boolean;
  usaSegreteriaBucataPadre: boolean;
  foglia: boolean;
  dataAttivazione: Date;
  dataCessazione: Date;
  anarchica: boolean;
  ufficio: boolean;
  idAzienda: Azienda;
  idStrutturaReplicata: Struttura;
  struttureReplicheList: Struttura[];
  idStrutturaPadre: Struttura;
  idContatto: Contatto;
  attributiStruttura: AttributiStruttura;
  version: string;
  struttureFiglieList: Struttura[];

  fk_strutturaUnificataDestinazioneList: ForeignKey;
  fk_strutturaUnificataSorgenteList: ForeignKey;
  fk_idAzienda: ForeignKey;
  fk_utenteStrutturaList: ForeignKey;
  fk_idStrutturaSegreteria: ForeignKey;
  fk_idStrutturaPadre: ForeignKey;
  fk_struttureFiglieList: ForeignKey;
  fk_struttureSegretariateList: ForeignKey;
  fk_pecStrutturaList: ForeignKey;
  fk_idStrutturaReplicata: ForeignKey;
  fk_idContatto: ForeignKey;
  fk_attributiStruttura: ForeignKey;

  // transient
  isPermessoPecPrincipale: boolean;
  propagaPermessoPec: boolean;
  fogliaCalcolata: boolean;
  fusioni: StrutturaUnificata[];
  nextSdrDateInformation: NextSDRDateInformation = {
    dataAttivazione: NextSDRDateTypes.ZonedDateTime,
    dataCessazione: NextSDRDateTypes.ZonedDateTime,
  };
}
