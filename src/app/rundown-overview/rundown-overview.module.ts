import { NgModule } from '@angular/core'
import { SharedModule } from '../shared/shared.module'
import { RundownOverviewComponent } from './components/rundown-overview/rundown-overview.component'
import { RundownOverviewRoutingModule } from './rundown-overview-routing.module'
import { PulsatingDotComponent } from './components/pulsating-dot/pulsating-dot.component'

@NgModule({
  declarations: [RundownOverviewComponent, PulsatingDotComponent],
  imports: [RundownOverviewRoutingModule, SharedModule],
})
export class RundownOverviewModule {}
