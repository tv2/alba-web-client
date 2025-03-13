import { NgModule } from '@angular/core'
import { StandaloneActionShelfComponent } from './components/standalone-action-shelf/standalone-action-shelf.component'
import { StandaloneShelfRoutingModule } from './standalone-shelf-routing.module'
import { ProducerShelfModule } from '../producer-shelf/producer-shelf.module'
import { CommonModule } from '@angular/common'

@NgModule({
  declarations: [StandaloneActionShelfComponent],
  imports: [CommonModule, StandaloneShelfRoutingModule, ProducerShelfModule],
})
export class StandaloneShelfModule {}
