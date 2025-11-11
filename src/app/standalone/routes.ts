import { RundownActionOverviewComponent } from './components/action-overview/rundown-action-overview.component'
import { Routes } from '@angular/router'
import { RundownClockComponent } from './components/rundown-clock/rundown-clock.component'

export enum StandalonePaths {
  RUNDOWN = 'rundown',
}

export enum RundownPaths {
  CLOCK = 'clock',
  ACTION_OVERVIEW = 'action-overview',
}

export const routes: Routes = [
  {
    path: StandalonePaths.RUNDOWN,
    children: [
      {
        path: RundownPaths.CLOCK,
        component: RundownClockComponent,
      },
      {
        path: RundownPaths.ACTION_OVERVIEW,
        component: RundownActionOverviewComponent,
      },
    ],
  },
]
