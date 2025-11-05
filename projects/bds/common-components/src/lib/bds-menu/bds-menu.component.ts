import { Component, Input } from "@angular/core";
import { ItemMenu } from "@bds/internauta-model";

@Component({
    selector: "bds-menu",
    templateUrl: "./bds-menu.component.html",
    styleUrls: ["./bds-menu.component.scss"],
    standalone: false
})
export class BdsMenuComponent {
  @Input() items: ItemMenu[];
  @Input() executeAction: (value: ItemMenu) => void;

  constructor() {}
}
