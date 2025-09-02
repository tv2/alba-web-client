import { RouterModule, Routes } from '@angular/router'
import { StandaloneActionShelfComponent } from './components/standalone-action-shelf/standalone-action-shelf.component'
import { NgModule } from '@angular/core'
import { RundownClockComponent } from './components/rundown-clock/rundown-clock.component'

export enum StandalonePaths {
  ACTION_SHELF = 'action-shelf',
  RUNDOWN_CLOCK = 'rundown-clock/native', // TODO: Remove `/native` when we have upgraded to newer version of CasparCG.
}

const routes: Routes = [
  {
    path: StandalonePaths.ACTION_SHELF,
    component: StandaloneActionShelfComponent,
  },
  {
    path: StandalonePaths.RUNDOWN_CLOCK,
    component: RundownClockComponent,
  },
]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class StandaloneRoutingModule {}
