import { NgModule } from '@angular/core'
import { StandaloneActionShelfComponent } from './components/standalone-action-shelf/standalone-action-shelf.component'
import { StandaloneShelfRoutingModule } from './standalone-shelf-routing.module'

@NgModule({
  declarations: [StandaloneActionShelfComponent],
  imports: [StandaloneShelfRoutingModule],
})
export class StandaloneShelfModule {}
