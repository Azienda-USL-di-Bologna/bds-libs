import { Injectable } from "@angular/core";
import { PermissionManagerService, OggettonePermessiEntitaGenerator, OggettoneOperation } from "@bds/common-tools";
import {
  getInternautaUrl,
  BaseUrlType,
  Contatto,
  EntitaStoredProcedure,
  PermessoEntitaStoredProcedure,
  PermessoStoredProcedure,
} from "@bds/internauta-model";
import { HttpClient } from "@angular/common/http";
import { DatePipe } from "@angular/common";

@Injectable({
  providedIn: "root",
})
export class PermessiContattoService extends PermissionManagerService {
  constructor(
    protected _http: HttpClient,
    protected datepipe: DatePipe
  ) {
    super(_http, getInternautaUrl(BaseUrlType.Permessi), datepipe);
  }

  /**
   *
   * @param permessiContatto
   */
  public eliminaPermessi(permessiContatto: PermessoEntitaStoredProcedure[]): PermessoEntitaStoredProcedure[] {
    const permessiUtente = new OggettonePermessiEntitaGenerator(null);
    const predicatoDaEliminare = "ACCESSO";
    const APPLICATION = "rubrica";
    const AMBITO = "RUBRICA";
    const TIPO = "CONTATTO";
    if (!!permessiContatto) {
      // console.log("%c loop permessi ", 'background-color: red; color: black;');
      permessiContatto.forEach((permessoEntita: PermessoEntitaStoredProcedure) => {
        permessiUtente.addPermessoEntitaStoredProcedures([permessoEntita]);

        const permesso: PermessoStoredProcedure = permessiUtente.buildPermessoDaEliminare(predicatoDaEliminare);

        permessiUtente.managePermessoOggettone(
          permessoEntita.soggetto,
          permessoEntita.oggetto,
          AMBITO,
          TIPO,
          [permesso],
          OggettoneOperation.REMOVE
        );
      });
    }
    return permessiUtente.getPermessiEntita();
  }

  /**
   *
   * @param addedContactsPermissions
   * @param contactLoaded
   */
  parseAddedContactsPermessionsToEntitaStoreProcedure(
    addedContactsPermissions: any[],
    contactLoaded: Contatto
  ): PermessoEntitaStoredProcedure[] {
    // const permessiDaAggiungere: PermessoEntitaStoredProcedure[] = [];
    const permessiUtente = new OggettonePermessiEntitaGenerator(null);
    const predicatoDaAggiungere = "ACCESSO";
    const APPLICATION = "rubrica";
    const AMBITO = "RUBRICA";
    const TIPO = "CONTATTO";
    if (!!addedContactsPermissions && addedContactsPermissions.length > 0) {
      addedContactsPermissions.forEach((addContactPermission) => {
        const soggetto = new EntitaStoredProcedure();
        const entita = addContactPermission["entita"];
        soggetto.id_provenienza = entita["idProvenienza"];
        soggetto.schema = "baborg";
        soggetto.table = addContactPermission["categoria"] === "PERSONA" ? "persone" : "strutture";
        soggetto.descrizione = addContactPermission["descrizioneCustom"];

        const oggetto = new EntitaStoredProcedure();
        oggetto.id_provenienza = contactLoaded.id;
        oggetto.schema = "rubrica";
        oggetto.table = "contatti";
        oggetto.descrizione = contactLoaded.descrizione;

        let permesso: PermessoStoredProcedure;

        // da qualche parte non è definito? allora non si dovrà propagare...
        let propagaSoggetto = addContactPermission["propagaSoggetto"] ? addContactPermission["propagaSoggetto"] : false;

        permesso = permessiUtente.buildPermesso(
          predicatoDaAggiungere,
          propagaSoggetto,
          false,
          false,
          APPLICATION,
          null,
          null,
          null
        );

        permessiUtente.managePermessoOggettone(soggetto, oggetto, AMBITO, TIPO, [permesso], OggettoneOperation.ADD);
      });
    }
    return permessiUtente.getPermessiEntita();
  }
}
