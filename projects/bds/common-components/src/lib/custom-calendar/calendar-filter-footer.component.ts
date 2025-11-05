import { Component, Input, EventEmitter, Output } from "@angular/core";

@Component({
    selector: "calendar-filter-footer",
    template: `
    <div class="calendar-filter-footer-button-container">
      <p-button
        label="Conferma"
        (onClick)="handleCalendarButtonEvent('doFilter', $event)"
      ></p-button>
      <p-button
        label="Oggi"
        (onClick)="handleCalendarButtonEvent('setToday', $event)"
      ></p-button>
      <p-button
        label="Svuota"
        (onClick)="handleCalendarButtonEvent('clear', $event)"
      ></p-button>
    </div>
  `,
    standalone: false
})
export class CalendarFilterFooterComponent {
  /* @Input() filterField: string;
  @Input() calendar: any;
  @Input() filter: any; */
  @Output() buttonClick = new EventEmitter<{ action: string; event: any }>();

  handleCalendarButtonEvent(action: string, event: any) {
    this.buttonClick.emit({ action, event });
  }
}
