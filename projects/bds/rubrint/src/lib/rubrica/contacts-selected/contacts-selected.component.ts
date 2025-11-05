import { Component, AfterViewInit, ViewChild, ElementRef, OnInit, OnDestroy } from "@angular/core";
import { CustomContactService, SelectedContact } from "../services/custom-contact.service";
import { Subscription } from "rxjs";
import { Apps, SelectedContactType } from "../utils/app-constants";
import { RubricaVisualizerService } from "../services/rubrica-visualizer.service";

@Component({
  selector: "contacts-selected",
  templateUrl: "./contacts-selected.component.html",
  styleUrls: ["./contacts-selected.component.scss"],
  standalone: false,
})
export class ContactsSelectedComponent implements OnInit, AfterViewInit, OnDestroy {
  // Variabili per slider
  @ViewChild("slider") private slider: ElementRef;
  @ViewChild("container") private container: ElementRef;
  @ViewChild("upbox") private upbox: ElementRef;
  @ViewChild("downbox") private downbox: ElementRef;
  private MIN_Y_SLIDER: number = 15;
  private MAX_Y_SLIDER: number = 85;
  private sliding: boolean = false;
  public SelectedContactTypeEnum = SelectedContactType;
  public selectedContactList: SelectedContact[];

  private subscriptions: Subscription[] = [];
  public callerApp: Apps = Apps.NONE;

  constructor(private customContactService: CustomContactService, public rubricaVisualizer: RubricaVisualizerService) {}

  ngOnInit() {
    this.subscriptions.push(
      this.customContactService.callerApp.subscribe((app: Apps) => {
        this.callerApp = app;
      })
    );
  }

  ngAfterViewInit() {
    this.setResponsiveSliders();
  }

  private setResponsiveSliders(): void {
    const that = this;
    if (this.slider) {
      this.slider.nativeElement.onmousedown = function (event: MouseEvent) {
        that.sliding = true;
        event.preventDefault();
        const totalY = that.container.nativeElement.offsetHeight;
        const offsetUpSide = event.clientY - that.upbox.nativeElement.offsetHeight;
        document.onmouseup = function () {
          that.sliding = false;
          document.onmousemove = null;
          document.onmouseup = null;
        };

        document.onmousemove = function (e: MouseEvent) {
          e.preventDefault();
          const yUp = e.clientY - offsetUpSide;
          const contactWrapperHeight = (yUp * 100) / totalY;
          if (contactWrapperHeight >= that.MIN_Y_SLIDER && contactWrapperHeight < that.MAX_Y_SLIDER) {
            that.upbox.nativeElement.style.height = contactWrapperHeight + "%";
            that.upbox.nativeElement.style.flex = "none";
            that.downbox.nativeElement.style.height = 100 - contactWrapperHeight + "%";
          }
          /* if (e.clientX >= that.MIN_X_LEFTSIDE) {
          } */
        };
      };
    }
  }

  ngOnDestroy() {
    this.subscriptions.forEach((subscription) => {
      subscription.unsubscribe();
    });
  }
}
