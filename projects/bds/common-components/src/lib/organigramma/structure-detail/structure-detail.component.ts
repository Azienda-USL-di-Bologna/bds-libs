import { Component, OnInit, Input, input } from "@angular/core";
import {
  ConfigurazioneService,
  Struttura,
  ENTITIES_STRUCTURE,
  StrutturaService,
  UtenteStruttura,
  ParametroAziende,
} from "@bds/internauta-model";
import { JwtLoginService, UtenteUtilities } from "@bds/jwt-login";
import { DataOrganigrammaMode } from "../organigramma.utils";

@Component({
  selector: "lib-structure-detail",
  templateUrl: "./structure-detail.component.html",
  styleUrls: ["./structure-detail.component.scss"],
  standalone: false,
})
export class StructureDetailComponent implements OnInit {
  public _strutturaSelezionata: Struttura;
  public _utenteStrutturaSelezionato: UtenteStruttura;
  public _dataRiferimento: Date;
  public totaleUtenti: number;
  public nomeStrutturaLabel: string;
  private selectdProjection: string = ENTITIES_STRUCTURE.baborg.struttura.standardProjections.StrutturaWithPlainFields;
  private utenteConnesso: UtenteUtilities;
  public mostraAttivoDal: ParametroAziende[];
  public dataOrganigrammaMode = input.required<DataOrganigrammaMode>();

  @Input() set strutturaSelezionata(value: Struttura) {
    this._strutturaSelezionata = value;
  }

  get strutturaSelezionata(): Struttura {
    return this._strutturaSelezionata;
  }

  @Input() set utenteStrutturaSelezionato(value: UtenteStruttura) {
    this._utenteStrutturaSelezionato = value;
  }

  get utenteStrutturaSelezionato(): UtenteStruttura {
    return this._utenteStrutturaSelezionato;
  }

  @Input() set dataRiferimento(value: Date) {
    if (value) {
      this._dataRiferimento = value;
      this.totaleUtenti = 0;
      this.nomeStrutturaLabel = "";
    }
  }

  get dataRiferimento(): Date {
    return this._dataRiferimento;
  }

  public totaleUtentiReceived(value: any) {
    this.totaleUtenti = value;
    this.nomeStrutturaLabel = "";
    this.nomeStrutturaLabel =
      this.totaleUtenti === 1 ? " (" + this.totaleUtenti + " utente)" : " (" + this.totaleUtenti + " utenti)";
  }

  constructor(
    private strutturaService: StrutturaService,
    private loginService: JwtLoginService,
    private configurazioneService: ConfigurazioneService
  ) {}

  ngOnInit() {
    this.loginService.loggedUser$.subscribe((utente: UtenteUtilities) => {
      if (utente) {
        this.utenteConnesso = utente;
      }
    });
  }

  public canSeeCheckBox(): boolean {
    return (
      !this._strutturaSelezionata.ufficio &&
      (this.utenteConnesso?.isCA() || this.utenteConnesso?.isCI() || this.utenteConnesso?.isSD())
    );
  }

  private getPresettedStrutturaForUpdate(): Struttura {
    const strutturaDaSalvare = new Struttura();
    strutturaDaSalvare.id = this._strutturaSelezionata.id;
    strutturaDaSalvare.version = this._strutturaSelezionata.version;
    strutturaDaSalvare.spettrale = this._strutturaSelezionata.spettrale;
    return strutturaDaSalvare;
  }

  public checkboxSpettraliClicked() {
    const strutturaDaSalvare = this.getPresettedStrutturaForUpdate();
    this.strutturaService.patchHttpCall(strutturaDaSalvare, strutturaDaSalvare.id, this.selectdProjection, null).subscribe(
      (res) => {
        this._strutturaSelezionata.version = res.version;
      },
      (err) => {
        console.error("Errore nell'aggiornamento della spettralità della struttura");
        console.error(err);
      }
    );
  }
}
