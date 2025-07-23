import { NgModule } from '@angular/core'
import { StandaloneActionShelfComponent } from './components/standalone-action-shelf/standalone-action-shelf.component'
import { StandaloneRoutingModule } from './standalone-routing.module'
import { ProducerShelfModule } from '../producer-shelf/producer-shelf.module'
import { CommonModule } from '@angular/common'
import { RundownClockComponent } from './components/rundown-clock/rundown-clock.component'
import { OnAirRundownClockComponent } from './components/on-air-rundown-clock/on-air-rundown-clock.component'
import { OffAirRundownClockComponent } from './components/off-air-rundown-clock/off-air-rundown-clock.component'
import { SharedModule } from '../shared/shared.module'

@NgModule({
  declarations: [StandaloneActionShelfComponent, RundownClockComponent, OnAirRundownClockComponent, OffAirRundownClockComponent],
  imports: [CommonModule, StandaloneRoutingModule, ProducerShelfModule, SharedModule],
})
export class StandaloneModule {}
