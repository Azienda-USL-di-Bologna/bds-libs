import { Component, Input, EventEmitter, Output, ViewChild } from "@angular/core";
import { DatePicker } from "primeng/datepicker";

@Component({
  selector: "custom-calendar",
  templateUrl: "./custom-calendar.component.html",
  styles: [
    `
      :host {
        width: 100%;
        background-color: var(--p-inputtext-background);
        display: flex;
        flex-wrap: nowrap;
        flex-direction: row;
        padding: 0 4px;
      }

      ::ng-deep .single-calendar-box {
        display: flex;
        flex-wrap: nowrap;
        flex-direction: row;
      }
      ::ng-deep .single-calendar-box label {
        font-size: 0.85rem;
        margin: 0;
        padding: 0;
      }

      ::ng-deep .single-calendar-box input.focused {
        background-color: #ffe6c8 !important;
      }

      ::ng-deep .single-calendar-box p-calendar input {
        padding: 0.429rem 0;
      }

      ::ng-deep .custom-calendar-panel,
      ::ng-deep .custom-calendar-panel .p-datepicker-header {
        background-color: #ffe6c8 !important;
      }
      ::ng-deep .p-dark .single-calendar-box input.focused,
      ::ng-deep .p-dark .custom-calendar-panel,
      ::ng-deep .p-dark .custom-calendar-panel .p-datepicker-header {
        background-color: var(--p-datepicker-panel-background) !important;
      }
    `,
  ],
  standalone: false,
})
export class CustomCalendarComponent {
  /* @Input() initialStartDate: Date;
  @Input() initialEndDate: Date; */
  @Input() inputStyleClass: string | undefined;
  @Input() minDate: Date = new Date(1980, 1, 1);
  @Input() maxDate: Date = new Date(new Date().getFullYear(), 11, 31);

  @Output() intervalDateSelected = new EventEmitter<{ startDate: Date; endDate: Date }>();

  @ViewChild("calendarStartDate") calendarStartDate: DatePicker;
  @ViewChild("calendarEndDate") calendarEndDate: DatePicker;

  public startDateCalendarInWork: boolean = false;
  public endDateCalendarInWork: boolean = false;

  private openedStartDateCalendarBecauseEmpty: boolean = false;
  private clickOutsideJustHappened: boolean = false;

  private previousStartDate: Date;
  private previousEndDate: Date;

  @Input("startDateSelected") public _startDateSelected: Date;
  @Input("endDateSelected") public _endDateSelected: Date;

  get startDateSelected(): Date {
    return this._startDateSelected;
  }
  set startDateSelected(value: Date) {
    this._startDateSelected = value;
  }
  get endDateSelected(): Date {
    return this._endDateSelected;
  }
  set endDateSelected(value: Date) {
    this._endDateSelected = value;
  }

  select(calendar: DatePicker) {
    console.log("select");
  }

  /**
   * Handles the click outside event for the calendar component.
   * Sets a flag to indicate that a click outside event has just happened,
   * which is used by the close() methods that will be trigger after the
   * click outside event.
   *
   * @param event The click event object.
   * @param calendar The calendar component instance.
   */
  public clickOutside(event: any, calendar: DatePicker): void {
    console.log("clickOutside", event);
    this.clickOutsideJustHappened = true;

    if (!this.startDateSelected && this.endDateSelected) {
      this.clearEndDate();
    }
  }

  show(calendar: DatePicker) {
    console.log("show");
  }

  /**
   * Handles the blur event for the calendar component.
   * Emits the selected interval if the start or end date has changed.
   * It manages the case where the user change the date using the input fields.
   *
   * @param calendar The calendar component instance.
   */
  public blur(calendar: DatePicker): void {
    console.log("blur");
    if (calendar.inputId === "calendarStartDate") {
      if (this.previousStartDate != this.startDateSelected) {
        this.emitSelectedInterval();
      }
    } else if (calendar.inputId === "calendarEndDate") {
      if (this.previousEndDate != this.endDateSelected) {
        this.emitSelectedInterval();
      }
    }
  }

  input(calendar: DatePicker) {
    console.log("input");
  }

  /**
   * Gesitsco nell'evento di close del calendario il fatto che l'utente abbia o meno selezionato una data.
   * Apro l'altro calendario se necessario in modo da far inserire un intervallo di tempo all'utente.
   *
   * @param calendar
   * @returns
   */
  public close(event: any, calendar: DatePicker): void {
    console.log("close", event);
    if (this.clickOutsideJustHappened) {
      this.clickOutsideJustHappened = false;
      return;
    }
    if (calendar.inputId === "calendarStartDate") {
      if (this.openedStartDateCalendarBecauseEmpty) {
        this.openedStartDateCalendarBecauseEmpty = false;
        this.emitSelectedInterval();
        return;
      }
      /* if (!this.calendarEndDate.value) {
        this.calendarEndDate.writeValue(this.calendarStartDate.value);
      } */
      this.calendarEndDate.writeValue(this.calendarStartDate.value);
      this.calendarEndDate.toggle();
    } else if (calendar.inputId === "calendarEndDate") {
      if (!this.calendarStartDate.value) {
        this.calendarStartDate.writeValue(this.calendarEndDate.value);
        this.openedStartDateCalendarBecauseEmpty = true;
        this.calendarStartDate.toggle();
      } else {
        this.emitSelectedInterval();
      }
    }
  }

  public clear(): void {
    console.log("clear");
    this.clearStartDate();
    this.emitSelectedInterval();
  }

  private clearStartDate(): void {
    this.calendarStartDate.clear();
    this.startDateSelected = null;
    this.calendarStartDate.writeValue(null);
  }

  private clearEndDate(): void {
    this.calendarEndDate.clear();
    this.endDateSelected = null;
    this.calendarEndDate.writeValue(null);
  }

  public focus(calendar: DatePicker): void {
    console.log("focus");
    if (calendar.inputId === "calendarStartDate") {
      this.previousStartDate = this.startDateSelected;
    } else if (calendar.inputId === "calendarEndDate") {
      this.previousEndDate = this.endDateSelected;
    }
  }

  /**
   * Informo il chiamante dell'intervallo di tempo scelto
   */
  private emitSelectedInterval(): void {
    this.intervalDateSelected.emit({ startDate: this.calendarStartDate.value, endDate: this.calendarEndDate.value });
  }
}
