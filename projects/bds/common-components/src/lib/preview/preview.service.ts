import { Injectable } from "@angular/core";
import {
  Applicazioni,
  CODICI_RUOLO,
  DocDetailView,
  PermessoDocService,
  UrlsGenerationStrategy,
  Utente,
  VisibilitaDoc,
} from "@bds/internauta-model";
import { JwtLoginService, UtenteUtilities } from "@bds/jwt-login";
import { FILTER_TYPES, FilterDefinition, FiltersAndSorts } from "@bds/next-sdr";
import { MessageService } from "primeng/api";

@Injectable({
  providedIn: "root",
})
export class PreviewService {
  private utenteUtilitiesLogin: UtenteUtilities;
  constructor(
    private loginService: JwtLoginService,
    private permessoDocService: PermessoDocService,
    private messageService: MessageService
  ) {
    this.loginService.loggedUser$.subscribe((loggedUser) => {
      this.utenteUtilitiesLogin = loggedUser;
    });
  }

  private openInterAppUrl(doc: DocDetailView) {
    const encodeParams =
      doc.idApplicazione.urlGenerationStrategy === UrlsGenerationStrategy.TRUSTED_URL_WITH_CONTEXT_INFORMATION ||
      doc.idApplicazione.urlGenerationStrategy === UrlsGenerationStrategy.TRUSTED_URL_WITHOUT_CONTEXT_INFORMATION;
    const addRichiestaParam = true;
    const addPassToken = true;
    this.loginService
      .buildInterAppUrl(
        doc.urlComplete,
        encodeParams,
        addRichiestaParam,
        addPassToken,
        true,
        true,
        undefined,
        doc.idApplicazione.id as Applicazioni
      )
      .subscribe((url: string) => {
        console.log("url aperto: ", url);
      });
  }
  /**
   * L'utente ha cliccato per aprire un documento.
   * Gestisco l'evento
   * @param doc
   */
  public openDoc(doc: DocDetailView, utente: Utente, isAccessibile?: boolean) {
    // if (doc.pregresso || isAccessibile) {
    //   return this.openPregresso(doc as DocDetailView);
    // }
    if (this.utenteUtilitiesLogin.hasRole(CODICI_RUOLO.OS) && doc.visibilita !== VisibilitaDoc.RISERVATO) {
      return this.openInterAppUrl(doc);
    }
    if (
      this.utenteUtilitiesLogin.hasRole(CODICI_RUOLO.MOS) &&
      doc.visibilita !== VisibilitaDoc.RISERVATO &&
      doc.visibilita !== VisibilitaDoc.LIMITATA
    ) {
      return this.openInterAppUrl(doc);
    }
    const filtersAndSorts = new FiltersAndSorts();
    filtersAndSorts.addFilter(new FilterDefinition("idPersona.id", FILTER_TYPES.not_string.equals, utente.idPersona.id));
    filtersAndSorts.addFilter(new FilterDefinition("idDocDetail.id", FILTER_TYPES.not_string.equals, doc.id));
    this.permessoDocService.getData("PermessoDocWithPlainFields", filtersAndSorts, null).subscribe((res) => {
      if (res && res.results) {
        if (res.results.length > 0) {
          this.openInterAppUrl(doc);
        } else {
          this.messageService.add({
            severity: "info",
            summary: "Attenzione",
            key: "docsListToast",
            detail: `Apertura del documento non consentita`,
          });
        }
      }
    });
  }
}
