
import { ConfirmationService } from "primeng/api";
import { Observable, Observer } from "rxjs";
import { Injectable } from "@angular/core";
import { GroupEditingComponent } from "./group-editing.component";

@Injectable()
export class CanDeactivateGroupEditingGuard  {
  constructor(private confirmationService: ConfirmationService) {}

  canDeactivate(componentGroupEditing: GroupEditingComponent) {
    if (componentGroupEditing.groupForm.touched && componentGroupEditing.groupForm.dirty) {
      // pop up
      // console.log("GUARD show popup");
      return Observable.create((observer: Observer<boolean>) => {
        this.confirmationService.confirm({
          message: "Ci sono modifiche non salvate, procedendo verranno perse. Vuoi continuare?",
          header: "Conferma navigazione",
          icon: "pi pi-exclamation-triangle",
          key: "confirmation",
          accept: () => {
            observer.next(true);
            observer.complete();
          },
          reject: () => {
            observer.next(false);
            observer.complete();
          },
        });
      });
    } else {
      // allow navigation
      return true;
    }
  }
}
