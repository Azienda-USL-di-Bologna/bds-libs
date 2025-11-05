import { Component, ViewChild, ElementRef, AfterViewInit, OnDestroy } from "@angular/core";
import { CustomContactService, ProgressBarEvent, ExternalAppData } from "./services/custom-contact.service";
import { Subscription, first } from "rxjs";
import { ActivatedRoute } from "@angular/router";
import { SelectionModes, Apps, VisualizationRequest } from "./utils/app-constants";
import { Title } from "@angular/platform-browser";
import { JwtLoginService, UtenteUtilities } from "@bds/jwt-login";
import { RubricaVisualizerService } from "./services/rubrica-visualizer.service";

@Component({
  selector: "rubrica",
  templateUrl: "./rubrica.component.html",
  styleUrls: ["./rubrica.component.scss"],
  standalone: false,
})
export class RubricaComponent implements AfterViewInit, OnDestroy {
  private subscriptions: Subscription[] = [];
  private modeParamAlreadyRead = false;

  @ViewChild("leftslider") private leftslider: ElementRef;
  @ViewChild("rightslider") private rightslider: ElementRef;
  @ViewChild("containerone") private containerone: ElementRef;
  @ViewChild("containertwo") private containertwo: ElementRef;
  @ViewChild("destinataribox") private destinataribox: ElementRef;
  @ViewChild("contactsListFilter") private contactsListFilter: ElementRef;

  /* private MIN_X_LEFTSLIDER: number = 5;
  private MAX_X_LEFTSLIDER: number = 30;
  private MIN_XPX_LEFTSIDE: number = 200;
  private MIN_X_RIGHTSLIDER: number = 25;
  private MAX_X_RIGHTSLIDER: number = 70;
  private MIN_XPX_RIGHTSIDE: number = 410; */

  private progressBarDependencies = {};

  public sliding: boolean = false;
  public progressBarEnable: boolean = false;
  public selectionModeActive: SelectionModes = SelectionModes.OFF;
  public callerApp: Apps = Apps.NONE;
  public visualizationRequests: VisualizationRequest[] = [];

  public displayMegeContattiPopup: boolean = false;
  public estemporaneoMode: boolean = false;
  private savedTitle: string;

  constructor(
    private customContactService: CustomContactService,
    private activatedRoute: ActivatedRoute,
    private titleService: Title,
    private loginService: JwtLoginService,
    public rubricaVisualizer: RubricaVisualizerService
  ) {
    this.subscriptions.push(
      this.customContactService.progressBarEvent.subscribe((e: ProgressBarEvent) => {
        if (e) {
          this.progressBarDependencies[e.caller] = e.enable;
          const keys = Object.keys(this.progressBarDependencies);
          let enable = false;
          for (const key of keys) {
            if (this.progressBarDependencies[key]) {
              enable = true;
            }
          }
          setTimeout(() => {
            this.progressBarEnable = enable;
          }, 0);
        }
      })
    );

    this.subscriptions.push(
      this.customContactService.showPopupMergeContatti.subscribe((show: boolean) => (this.displayMegeContattiPopup = show))
    );

    this.subscriptions.push(
      this.customContactService.estemporaneoMode.subscribe((show: boolean) => {
        this.estemporaneoMode = show;
      })
    );

    this.subscriptions.push(
      this.loginService.loggedUser$.pipe(first()).subscribe((u: UtenteUtilities) => {
        if (u) {
          console.log("UtenteUtilities caricato: ", u);
        }
        this.activatedRoute.queryParams.subscribe((params) => {
          if (!this.modeParamAlreadyRead) {
            this.modeParamAlreadyRead = true;
            const mode = params["mode"];
            const from = params["from"];
            if (!!from) {
              this.callerApp = from;
            }
            if (mode === "selection") {
              this.selectionModeActive = customContactService.getExternalDataFromSessionStorage();
              this.visualizationRequests = customContactService._callerData.visualizationRequests;
            }
            setTimeout(() => {
              customContactService.manageSelectionMode(this.selectionModeActive);
              customContactService.manageCallerApp(this.callerApp);
              customContactService.manageVisualizationRequests(this.visualizationRequests);
            }, 0);
          }
        });
      })
    );
  }

  ngOnInit() {
    this.savedTitle = this.titleService.getTitle();
    this.titleService.setTitle("Rubrica Internauta");
    //inizializzo il servizio che decide che parti di interfaccia visualizzare
    this.rubricaVisualizer.init(this.selectionModeActive, this.callerApp, this.visualizationRequests);
  }

  ngAfterViewInit() {
    //this.setResponsiveSliders();
  }

  /* private setResponsiveSliders(): void {
    const that = this;
    if (this.leftslider) {
      this.leftslider.nativeElement.onmousedown = function (event: MouseEvent) {
        that.sliding = true;
        event.preventDefault();
        const totalX = that.containertwo.nativeElement.offsetWidth;
        const offsetLeftSide = event.clientX - that.contactsListFilter.nativeElement.offsetWidth;
        document.onmouseup = function () {
          that.sliding = false;
          document.onmousemove = null;
          document.onmouseup = null;
        };

        document.onmousemove = function (e: MouseEvent) {
          e.preventDefault();
          if (e.clientX >= that.MIN_XPX_LEFTSIDE) {
            const xLeft = e.clientX - offsetLeftSide;
            const contactWrapperWidth = (xLeft * 100) / totalX;
            if (contactWrapperWidth >= that.MIN_X_LEFTSLIDER && contactWrapperWidth < that.MAX_X_LEFTSLIDER) {
              that.destinataribox.nativeElement.style.width = contactWrapperWidth + "%";
              that.destinataribox.nativeElement.style.flex = "none";
            }
          }
        };
      };
    }

    this.rightslider.nativeElement.onmousedown = function (event: MouseEvent) {
      that.sliding = true;
      event.preventDefault();
      const totalX = that.containerone.nativeElement.offsetWidth;
      const offsetLeftSide = event.clientX - that.destinataribox.nativeElement.offsetWidth;
      document.onmouseup = function () {
        that.sliding = false;
        document.onmousemove = null;
        document.onmouseup = null;
      };

      document.onmousemove = function (e: MouseEvent) {
        e.preventDefault();
        if (e.clientX >= that.MIN_XPX_RIGHTSIDE) {
          const xLeft = e.clientX - offsetLeftSide;
          const contactWrapperWidth = (xLeft * 100) / totalX;
          if (contactWrapperWidth >= that.MIN_X_RIGHTSLIDER && contactWrapperWidth < that.MAX_X_RIGHTSLIDER) {
            that.contactsListFilter.nativeElement.style.width = contactWrapperWidth + "%";
            that.contactsListFilter.nativeElement.style.flex = "none";
          }
        }
      };
    };
  } */

  ngOnDestroy() {
    this.subscriptions.forEach((subscription) => {
      subscription.unsubscribe();
    });

    this.titleService.setTitle(this.savedTitle);
  }
}
