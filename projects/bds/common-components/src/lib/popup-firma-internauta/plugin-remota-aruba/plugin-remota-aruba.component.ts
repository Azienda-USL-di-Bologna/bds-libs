import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { ExtendedFirmePersona } from "../extendedfirmapersona";
import { PopUpFirmaInternautaService } from "../popup-firma-internauta.service";

@Component({
  selector: "plugin-remota-aruba",
  templateUrl: "./plugin-remota-aruba.component.html",
  styleUrl: "./plugin-remota-aruba.component.scss",
  standalone: false,
})
export class PluginRemotaArubaComponent implements OnInit {
  private _firmaSelezionata: ExtendedFirmePersona;
  public otp: string = "";

  @Input() firmaSelezionata!: ExtendedFirmePersona;
  @Output() otpMomentaneo = new EventEmitter<string>();
  constructor(private popUpFirmaInternuataService: PopUpFirmaInternautaService) {}
  ngOnInit() {}
  public inviaOtp() {
    this.otpMomentaneo.emit(this.otp);
  }
}
