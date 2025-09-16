import { StandaloneActionShelfComponent } from './components/standalone-action-shelf/standalone-action-shelf.component'
import { Routes } from '@angular/router'
import { RundownClockComponent } from './components/rundown-clock/rundown-clock.component'

export enum StandalonePaths {
  ACTION_SHELF = 'action-shelf',
  RUNDOWN_CLOCK = 'rundown-clock/native', // TODO: Remove `/native` when we have upgraded to newer version of CasparCG.
}

export const routes: Routes = [
  {
    path: StandalonePaths.ACTION_SHELF,
    component: StandaloneActionShelfComponent,
  },
  {
    path: StandalonePaths.RUNDOWN_CLOCK,
    component: RundownClockComponent,
  },
]
