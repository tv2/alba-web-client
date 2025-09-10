import { Routes } from '@angular/router'
import { DesktopGuard } from './shared/guards/desktop-guard'
import { Paths } from './paths'

export const routes: Routes = [
  {
    path: Paths.HOME,
    canActivate: [DesktopGuard],
    loadChildren: () => import('./rundown-overview/routes').then(({ routes }) => routes),
  },
  {
    path: Paths.RUNDOWNS,
    canActivate: [DesktopGuard],
    loadChildren: () => import('./rundown-overview/routes').then(({ routes }) => routes),
  },
  {
    path: Paths.SETTINGS,
    canActivate: [DesktopGuard],
    loadChildren: () => import('./settings/routes').then(({ routes }) => routes),
  },
  {
    path: `${Paths.RUNDOWNS}/:rundownId`,
    canActivate: [DesktopGuard],
    loadChildren: () => import('./rundown-view/routes').then(({ routes }) => routes),
  },
  {
    path: `${Paths.STATUS}`,
    canActivate: [DesktopGuard],
    loadChildren: () => import('./status-overview/routes').then(({ routes }) => routes),
  },
  {
    path: `${Paths.STANDALONE}`,
    loadChildren: () => import('./standalone-shelf/routes').then(({ routes }) => routes),
  },
]
