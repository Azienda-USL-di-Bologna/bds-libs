import { OggettonePermessiEntitaGenerator } from "@bds/common-tools";
import { Contatto, PermessoEntitaStoredProcedure } from "@bds/internauta-model";
import { PermessiContattoService } from "../services/permessi-contatto.service";
import { MessageService } from "primeng/api";

export class PermessiUtils {
  public managePermessiAndSave(
    contact: Contatto,
    permessiDaSpegnere: PermessoEntitaStoredProcedure[],
    contattiSelezionatiACuiDarePermesso: GenericEntityContainer[],
    group: Contatto,
    permissionManagerService: PermessiContattoService,
    messageService: MessageService
  ) {
    console.log("managePermessiAndSave");
    console.log("Contatti a cui dare permesso:", contattiSelezionatiACuiDarePermesso);
    let permessiSUM: PermessoEntitaStoredProcedure[] = [];
    let daEliminare: PermessoEntitaStoredProcedure[] = [];
    if (contact.riservato) {
      if (!!permessiDaSpegnere && permessiDaSpegnere.length > 0) {
        console.log("Primo caso");
        // Può essere che tra i permessi da eliminare ci sia un permesso che poi è stato riaggiunto, in questo caso lo tolgo dagli eliminati così verrà semplicemente aggiornato
        if (!!contattiSelezionatiACuiDarePermesso && contattiSelezionatiACuiDarePermesso.length > 0) {
          let i = permessiDaSpegnere.length;
          while (i--) {
            if (
              contattiSelezionatiACuiDarePermesso.some(
                (element) => element["entita"]["idProvenienza"] === permessiDaSpegnere[i].soggetto.id_provenienza
              )
            ) {
              permessiDaSpegnere.splice(i, 1);
            }
          }
        }
        if (permessiDaSpegnere.length > 0) {
          daEliminare.push(...permissionManagerService.eliminaPermessi(permessiDaSpegnere));
          permessiSUM.push(...daEliminare);
        }
      }
      if (contattiSelezionatiACuiDarePermesso != undefined && contattiSelezionatiACuiDarePermesso.length > 0) {
        console.log("Secondo caso");
        // console.log('%c addendoum ', 'background-color:violet;',this.contattiSelezionatiACuiDarePermesso);
        const permessiDaAggiungere = permissionManagerService.parseAddedContactsPermessionsToEntitaStoreProcedure(
          contattiSelezionatiACuiDarePermesso,
          group
        );
        permessiSUM.push(...permessiDaAggiungere);
      }
      if (group.permessiContatto && group.permessiContatto.length > 0) {
        permessiSUM.push(...group.permessiContatto);
      }
      if (permessiSUM.length > 0) {
        this.managePermessiDiUnContatto(permessiSUM, permissionManagerService, messageService);
      }
    } else {
      console.log("%c eliminaPermessiDiUnContatto ", "background-color: red");
      if (!!group.permessiContatto && group.permessiContatto.length > 0) {
        permessiDaSpegnere.push(...group.permessiContatto);
        daEliminare.push(...permissionManagerService.eliminaPermessi(permessiDaSpegnere));
        if (daEliminare.length > 0) this.managePermessiDiUnContatto(daEliminare, permissionManagerService, messageService);
      }
    }
  }

  public managePermessiDiUnContatto(
    permessiDaSalvare: PermessoEntitaStoredProcedure[],
    permissionManagerService: PermessiContattoService,
    messageService: MessageService
  ) {
    // const permessiDaSalvare = this.permissionManagerService.eliminaPermessi(permessiContatto);
    const permessiAggiunti: OggettonePermessiEntitaGenerator = new OggettonePermessiEntitaGenerator(null);
    console.log("%c managePermessiDiUnContatto ", "background:green;");

    permissionManagerService
      .managePermissionsAdvanced(permessiDaSalvare, permessiAggiunti.getPermessiEntita(), null, ["RUBRICA"], ["CONTATTO"])
      .subscribe(
        (res) => {
          // console.log("%c eliminati ", 'background-color: red; color: black;',res);
        },
        (err) => {
          messageService.add({
            severity: "error",
            summary: "Errore",
            detail: "Errore durante la modifica dei permessi.",
          });
          console.log("%c ERROR ", "background-color: red; color: black;", err);
        }
      );
  }

  public togliDaPermessiPresenti(
    permesso: PermessoEntitaStoredProcedure,
    index: number,
    permessiDaSpegnere: PermessoEntitaStoredProcedure[],
    group: Contatto
  ): PermessoEntitaStoredProcedure[] {
    if (
      !permessiDaSpegnere.some(
        (permessoEntita: PermessoEntitaStoredProcedure) =>
          permessoEntita.soggetto.id_provenienza === permesso.soggetto.id_provenienza
      )
    ) {
      console.log("Togli da permessi presenti");
      const permessoEliminato = group.permessiContatto.splice(index, 1);
      permessiDaSpegnere.push(permessoEliminato[0]);
    }
    // console.log('%c permessoEliminato ', 'background-color:yellow', permessoEliminato);
    // console.log('%c permessiDaEliminare ', 'background-color:blue', this.permessiDaEliminare);
    return permessiDaSpegnere;
  }

  public togliDaPermessiDaAggiungere(addendum: any, contattiSelezionatiACuiDarePermesso: GenericEntityContainer[]) {
    // console.log("togliDaPermessiDaAggiungere", addendum);
    const index = contattiSelezionatiACuiDarePermesso.indexOf(addendum, 0);
    if (index > -1) {
      contattiSelezionatiACuiDarePermesso.splice(index, 1);
    }
    // console.log("e ora...", this.addendaPermissions);
    return contattiSelezionatiACuiDarePermesso;
  }

  public getNumeroUtentiPermesso(additionalData: any, contenutoRichiesto: string): string {
    let valToReturn = null;
    if (additionalData) {
      /* console.log("adddata", additionalData) */
      switch (contenutoRichiesto) {
        case "utentiStruttura":
          valToReturn = JSON.parse(additionalData).count_utenti_struttura;
          break;
        case "utentiRamificazione":
          valToReturn =
            JSON.parse(additionalData).count_utenti_struttura + JSON.parse(additionalData).count_utenti_strutture_figlie;
          break;
      }
    }
    return valToReturn;
  }
}
class GenericEntityContainer {
  descrizione: string;
  categoria: string;
  //element: any;
  idEntita: number;
  descrizioneCustom: string;
  propagaSoggetto: boolean;
}
