
import { ContactEditingComponent } from "./contact-editing.component";
import { ConfirmationService } from "primeng/api";
import { Observable, Observer } from "rxjs";
import { Injectable } from "@angular/core";

// export interface CanComponentDeactivate {
//   canDeactivate: () => Observable<boolean> | Promise<boolean> | boolean;
// }

@Injectable()
export class CanDeactivateContactEditingGuard  {
  constructor(private confirmationService: ConfirmationService) {}

  canDeactivate(componentContactEditing: ContactEditingComponent) {
    // console.log("contact editing GUARD");
    if (componentContactEditing.contactForm.touched && componentContactEditing.contactForm.dirty) {
      // to do add pop up
      return Observable.create((observer: Observer<boolean>) => {
        this.confirmationService.confirm({
          message: "Ci sono modifiche non salvate, procedendo verranno perse. Vuoi continuare?",
          header: "Conferma navigazione",
          icon: "pi pi-exclamation-triangle",
          key: "confirmation",
          accept: () => {
            console.log("accept true");
            observer.next(true);
            observer.complete();
          },
          reject: () => {
            console.log("reject false");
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
