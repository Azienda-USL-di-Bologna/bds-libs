import { Component, Input, OnInit } from "@angular/core";
import { ExtendedFirmePersona } from "../extendedfirmapersona";

@Component({
  selector: "plugin-remota-namirial",
  templateUrl: "./plugin-remota-namirial.component.html",
  styleUrl: "./plugin-remota-namirial.component.scss",
  standalone: false,
})
export class PluginRemotaNamirialComponent implements OnInit {
  private _firmaSelezionata: ExtendedFirmePersona;
  public username: string = "";

  @Input() set firmaSelezionata(firmaSelezionata: ExtendedFirmePersona) {
    this._firmaSelezionata = firmaSelezionata;
  }
  get firmaSelezionata(): ExtendedFirmePersona {
    return this._firmaSelezionata;
  }
  ngOnInit() {}
}
