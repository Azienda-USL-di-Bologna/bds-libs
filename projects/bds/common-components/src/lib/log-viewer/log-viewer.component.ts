import { Component, OnDestroy, Input } from "@angular/core";
import { Subscription } from "rxjs";
import { KrintService, KrintLogDescription, KrintFilterOptions } from "@bds/internauta-model";

@Component({
    selector: "log-viewer",
    templateUrl: "./log-viewer.component.html",
    styleUrls: ["./log-viewer.component.scss"],
    standalone: false
})
export class LogViewerComponent implements OnDestroy {
  private subscriptions: Subscription[] = [];
  private _krintFilterOptions: KrintFilterOptions;

  public logRows: KrintLogDescription[] = []; /* ?.slice().reverse() */

  @Input() set krintFilterOptions(krintFilterOptions: KrintFilterOptions) {
    console.log("VOLGIO LOGGARE", krintFilterOptions);
    if (krintFilterOptions) {
      this._krintFilterOptions = krintFilterOptions;
      this.loadLogs();
    } else {
      this.logRows = [];
    }
  }

  constructor(private krintService: KrintService) {}

  private loadLogs(): void {
    this.subscriptions.push(
      this.krintService.getLogs(this._krintFilterOptions).subscribe(
        (res: KrintLogDescription[]) => {
          this.logRows = res;
        },
        (err: any) => {
          console.log("Errore nel caricamento dei log", err);
        }
      )
    );
  }

  ngOnDestroy() {
    this.subscriptions.forEach((subscription) => {
      subscription.unsubscribe();
    });
    this.subscriptions = [];
  }
}
