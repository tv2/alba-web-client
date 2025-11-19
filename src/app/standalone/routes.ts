import { Routes } from '@angular/router'

export enum StandalonePaths {
  RUNDOWN = 'rundown',
}

export const routes: Routes = [
  {
    path: StandalonePaths.RUNDOWN,
    loadChildren: () => import('./rundown/rundown.module').then(m => m.RundownModule),
  },
]
