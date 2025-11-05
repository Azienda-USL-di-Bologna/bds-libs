import { NgModule } from "@angular/core";
import { IntimusClientService } from "./intimus/intimus-client.service";
import { BeautifyEnumPipe } from "./pipes/beautify-enum.pipe";
import { BackendUtilityService } from "./services/backend-utility-service";
import { GenericTreeBds } from "../public_api";
@NgModule({
  imports: [],
  declarations: [BeautifyEnumPipe],
  exports: [BeautifyEnumPipe],
  providers: [IntimusClientService, BackendUtilityService, BeautifyEnumPipe, GenericTreeBds],
})
export class CommonToolsModule {}
