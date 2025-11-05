import { Component, OnInit, ViewChild, ElementRef, AfterViewInit, OnDestroy, Input } from "@angular/core";
import { Struttura, UtenteStruttura, CODICI_RUOLO, Azienda } from "@bds/internauta-model";
import { JwtLoginService, UtenteUtilities } from "@bds/jwt-login";
import { Title } from "@angular/platform-browser";
import { OrganigrammaMode } from "@bds/common-tools";
import { StructuresSelectionValues, StructuresSelectionObject } from "./structures/structures.component";
import { Subscription } from "rxjs";
import { DataOrganigrammaMode } from "./organigramma.utils";

@Component({
  selector: "lib-organigramma",
  templateUrl: "./organigramma.component.html",
  styleUrls: ["./organigramma.component.scss"],
  standalone: false,
})
export class OrganigrammaComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild("slider") private slider: ElementRef;
  @ViewChild("container") private container: ElementRef;
  @ViewChild("leftContainer") private leftContainer: ElementRef;
  private MIN_X_RIGHTSIDE: number = 20;
  private MAX_X_RIGHTSIDE: number = 70;
  private savedTitle: string;
  public _mode: OrganigrammaMode;
  public CODICI_RUOLO: any;
  public aziendaInput: Azienda;
  public aziendaSelezionata: Azienda;
  public strutturaSelezionataPerDettaglio: Struttura;
  public utenteStrutturaPerDettaglio: UtenteStruttura;
  public dataRiferimento: Date;
  readonly organigrammaMode = OrganigrammaMode;
  public dataOrganigrammaMode: DataOrganigrammaMode;

  @Input() set mode(value: OrganigrammaMode) {
    if (value) {
      this._mode = value;
    }
  }

  get mode(): OrganigrammaMode {
    return this._mode;
  }
  private subscriptions: Subscription[] = [];

  constructor(public loginService: JwtLoginService, private titleService: Title) {}

  ngOnInit() {
    this.savedTitle = this.titleService.getTitle();
    this.titleService.setTitle(this.savedTitle + " - Organigramma");
    this.CODICI_RUOLO = CODICI_RUOLO;

    this.subscriptions.push(
      this.loginService.loggedUser$.subscribe((u: UtenteUtilities) => {
        if (!this.aziendaSelezionata) {
          this.aziendaSelezionata = u
            .getUtente()
            .aziendeAttive.find((a) => a.id === u.getUtente().idPersona.fk_idAziendaDefault.id);
        }
      })
    );
  }

  ngAfterViewInit() {
    this.setResponsiveSliders();
  }

  private setResponsiveSliders(): void {
    const that = this;
    this.slider.nativeElement.onmousedown = function (event: MouseEvent) {
      event.preventDefault();
      const totalX = that.container.nativeElement.offsetWidth;
      const offsetLeftSide = event.clientX - that.leftContainer.nativeElement.offsetWidth;
      document.onmouseup = function () {
        document.onmousemove = null;
        document.onmouseup = null;
      };

      document.onmousemove = function (e: MouseEvent) {
        e.preventDefault();
        const xLeft = e.clientX - offsetLeftSide;
        const contactWrapperWidth = (xLeft * 100) / totalX;
        if (contactWrapperWidth >= that.MIN_X_RIGHTSIDE && contactWrapperWidth < that.MAX_X_RIGHTSIDE) {
          that.leftContainer.nativeElement.style.width = contactWrapperWidth + "%";
          //that.leftContainer.nativeElement.style.flex = "none";
        }
      };
    };
  }

  public structuresSelectionEmit(entitySelected: StructuresSelectionValues) {
    switch (entitySelected.changed) {
      case StructuresSelectionObject.Azienda:
        this.aziendaSelezionata = entitySelected.azienda;
        this.strutturaSelezionataPerDettaglio = null;
        this.utenteStrutturaPerDettaglio = null;
        break;
      case StructuresSelectionObject.Struttura:
        this.strutturaSelezionataPerDettaglio = entitySelected.struttura;
        this.dataRiferimento = entitySelected.dataRiferimento;
        this.dataOrganigrammaMode = entitySelected.dataOrganigrammaMode;
        break;
      case StructuresSelectionObject.UtenteStruttura:
        this.utenteStrutturaPerDettaglio = entitySelected.utenteStruttura;
        this.dataRiferimento = entitySelected.dataRiferimento;
        this.dataOrganigrammaMode = entitySelected.dataOrganigrammaMode;
        break;
      case StructuresSelectionObject.DataRiferimento:
        this.dataRiferimento = entitySelected.dataRiferimento;
        this.strutturaSelezionataPerDettaglio = null;
        this.utenteStrutturaPerDettaglio = null;
        //this.mode = null;
        break;
      case StructuresSelectionObject.DataOrganigrammaMode:
        this.dataOrganigrammaMode = entitySelected.dataOrganigrammaMode;
        if (this.dataOrganigrammaMode === DataOrganigrammaMode.NOW) {
          this.dataRiferimento = null;
        }
        this.strutturaSelezionataPerDettaglio = null;
        this.utenteStrutturaPerDettaglio = null;
        //this.mode = null;
        break;
    }
  }

  public ngOnDestroy() {
    this.titleService.setTitle(this.savedTitle);
  }
}
