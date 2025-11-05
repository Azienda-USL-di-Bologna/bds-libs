import { NgModule } from "@angular/core";
import { AmministrazioneMessaggiService } from "./services/amministrazione-messaggi.service";
import { ApplicazioneService } from "./services/applicazione.service";
import { AziendaService } from "./services/azienda.service";
import { AfferenzaStrutturaService } from "./services/afferenza-struttura.service";
import { StrutturaService } from "./services/struttura.service";
import { TipologiaStrutturaService } from "./services/tipologia_struttura.service";
import { TemplateMessaggiService } from "./services/template-messaggi.service";
import { UtenteService } from "./services/utente.service";
import { PersonaService } from "./services/persona.service";
import { StrutturaUnificataService } from "./services/struttura-unificata.service";
import { UtenteStrutturaService } from "./services/utente-struttura.service";
import { AmbitiSemanticiService } from "./services/ambiti-semantici.service";
import { StoricoRelazioneService } from "./services/storico-relazione.service";
import { ParametroAziendeService } from "./services/parametro-aziende.service";
import { KrintService } from "./services/krint.service";
import { DocService } from "./services/doc.service";
import { RelatedService } from "./services/related.service";
import { MezzoService } from "./services/mezzo.service";
import { SpedizioneService } from "./services/spedizione.service";
import { SmistamentoService } from "./services/smistamento.service";
import { DominioFirmaService } from "./services/dominio-firma.service";
import { FirmePersonaService } from "./services/firme-persona.service";
import { DocDetailViewService } from "./services/doc-detail-view.service";
import { DocDetailService } from "./services/doc-detail.service";
import { AttivitaService } from "../public_api";
import { ArchiviRecentiService } from "./services/archivi-recenti.service";
import { MonitoraggioService } from "./services/monitoraggio.service";
import { TipologiaRaccoltaSempliceService } from "./services/tipologia-raccolta-semplice.service";
import { RaccoltaSempliceService } from "./services/raccolta-semplice.service";
import { RegistroService } from "./services/registro.service";
import { DocAnnullatoService } from "./services/doc-annullato.service";
import { TipoArchivioDaMostrareService } from "./services/tipo-archivio-da-mostrare.service";

@NgModule({
  imports: [],
  declarations: [],
  exports: [],
  providers: [
    AmministrazioneMessaggiService,
    ApplicazioneService,
    AziendaService,
    AfferenzaStrutturaService,
    StrutturaService,
    TipologiaStrutturaService,
    StrutturaUnificataService,
    StoricoRelazioneService,
    TemplateMessaggiService,
    UtenteService,
    UtenteStrutturaService,
    PersonaService,
    AmbitiSemanticiService,
    ParametroAziendeService,
    DocService,
    DocDetailService,
    DocDetailViewService,
    RelatedService,
    MezzoService,
    SpedizioneService,
    SmistamentoService,
    KrintService,
    FirmePersonaService,
    DominioFirmaService,
    MonitoraggioService,
    RaccoltaSempliceService,
    TipologiaRaccoltaSempliceService,
    RegistroService,
    DocAnnullatoService,
    TipoArchivioDaMostrareService
  ],
})
export class InternautaModelModule {}
