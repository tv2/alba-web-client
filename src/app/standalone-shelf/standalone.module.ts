import { NgModule } from '@angular/core'
import { StandaloneActionShelfComponent } from './components/standalone-action-shelf/standalone-action-shelf.component'
import { StandaloneRoutingModule } from './standalone-routing.module'
import { ProducerShelfModule } from '../producer-shelf/producer-shelf.module'
import { CommonModule } from '@angular/common'

@NgModule({
  declarations: [StandaloneActionShelfComponent],
  imports: [CommonModule, StandaloneRoutingModule, ProducerShelfModule],
})
export class StandaloneModule {}
