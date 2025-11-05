import { HttpClient } from "@angular/common/http";
import { Component, Input, OnInit } from "@angular/core";
import { Doc, DocService, NoteVersamento, NoteVersamentoService } from "@bds/internauta-model";
import { Persona } from "@bds/internauta-model";
import { JwtLoginService, UtenteUtilities } from "@bds/jwt-login";

import { FILTER_TYPES, FilterDefinition, FiltersAndSorts, PagingConf, SORT_MODES, SortDefinition } from "@bds/next-sdr";
import { MessageService } from "primeng/api";

import { Subscription } from "rxjs";

@Component({
  selector: "app-note-versamento",
  templateUrl: "./note-versamento.component.html",
  styleUrls: ["./note-versamento.component.scss"],
  standalone: false,
})
export class NoteVersamentoComponent implements OnInit {
  private subscriptions: Subscription[] = [];
  private pageConfNoLimit: PagingConf = { conf: { page: 0, size: 999999 }, mode: "PAGE_NO_COUNT" };
  private utenteUtilities: UtenteUtilities;
  private _idDoc: number;
  public noteVersamento: NoteVersamento[] = [];
  public showDialogTesto: boolean = false;
  public testo: string = "";

  @Input() set idDoc(idDoc: number) {
    this._idDoc = idDoc;
    if (this._idDoc) {
      this.loadNote(this._idDoc);
    }
  }
  constructor(
    private noteVersamentoService: NoteVersamentoService,
    private loginService: JwtLoginService,
    private messageService: MessageService,
    private docService: DocService,
    private http: HttpClient
  ) {
    this.subscriptions.push(
      this.loginService.loggedUser$.subscribe((utenteUtilities: UtenteUtilities) => {
        this.utenteUtilities = utenteUtilities;
      })
    );
  }

  ngOnInit(): void {}

  private loadNote(idDoc: number): void {
    const projection: string = "CustomDocWithNoteVersamentoWithIdPersona";
    const initialFiltersAndSorts = new FiltersAndSorts();
    initialFiltersAndSorts.addFilter(new FilterDefinition("id", FILTER_TYPES.not_string.equals, idDoc));
    initialFiltersAndSorts.addSort(new SortDefinition("noteVersamentoList.dataInserimento", SORT_MODES.asc));
    const scope = this;
    this.subscriptions.push(
      this.docService.getData(projection, initialFiltersAndSorts, null, this.pageConfNoLimit).subscribe({
        next(res) {
          if (res) {
            scope.noteVersamento = [];
            res.results[0].noteVersamentoList.forEach((nota: NoteVersamento) => {
              scope.noteVersamento.push(nota);
            });
            scope.noteVersamento = [...scope.noteVersamento];
          }
        },
        error(err) {
          console.log("errore", err);
        },
      })
    );
  }

  public addNota(nota: string): void {
    const notaDaAggiungere = new NoteVersamento();
    notaDaAggiungere.nota = nota;
    notaDaAggiungere.idDoc = {
      id: this._idDoc,
    } as Doc;
    notaDaAggiungere.idPersona = {
      id: this.utenteUtilities.getUtente().idPersona.id,
    } as Persona;
    this.noteVersamentoService.postHttpCall(notaDaAggiungere).subscribe((res: NoteVersamento) => {
      this.messageService.add({
        severity: "success",
        summary: "Successo",
        detail: "Nota salvata con successo",
      });
      this.loadNote(this._idDoc);
      this.showDialogTesto = false;
      this.testo = "";
    });
  }

  public deleteNota(idNotaEliminare: number): void {
    this.noteVersamentoService.deleteHttpCall(idNotaEliminare).subscribe((res) => {
      this.messageService.add({
        severity: "success",
        summary: "Mittente",
        detail: "Mittente eliminato con successo",
      });
      this.loadNote(this._idDoc);
    });
  }
}
