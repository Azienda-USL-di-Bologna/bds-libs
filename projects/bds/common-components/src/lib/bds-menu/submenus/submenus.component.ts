import { Component, Input, ViewChild } from "@angular/core";
import { MatMenu } from "@angular/material/menu";
import { ItemMenu } from "@bds/internauta-model";

@Component({
    selector: "submenus",
    templateUrl: "./submenus.component.html",
    styleUrls: ["./submenus.component.scss"],
    standalone: false
})
export class SubmenusComponent {
  @Input() items: ItemMenu[];
  @Input() executeAction: (value: ItemMenu) => void;
  @ViewChild("childMenu", { static: true }) public childMenu: MatMenu;

  constructor() {}
}
