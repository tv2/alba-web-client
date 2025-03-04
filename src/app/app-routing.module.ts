import { NgModule } from '@angular/core'
import { RouterModule, Routes } from '@angular/router'
import { DesktopGuard } from './shared/guards/desktop-guard'

export enum Paths {
  HOME = '',
  RUNDOWNS = 'rundowns',
  STATUS = 'status',
  SETTINGS = 'settings',
  STANDALONE_SHELF = 'standalone-shelf',
}

const routes: Routes = [
  {
    path: Paths.HOME,
    canActivate: [DesktopGuard],
    loadChildren: () => import('./rundown-overview/rundown-overview.module').then(module => module.RundownOverviewModule),
  },
  {
    path: Paths.RUNDOWNS,
    canActivate: [DesktopGuard],
    loadChildren: () => import('./rundown-overview/rundown-overview.module').then(module => module.RundownOverviewModule),
  },
  {
    path: Paths.SETTINGS,
    canActivate: [DesktopGuard],
    loadChildren: () => import('./settings/settings.module').then(module => module.SettingsModule),
  },
  {
    path: `${Paths.RUNDOWNS}/:rundownId`,
    canActivate: [DesktopGuard],
    loadChildren: () => import('./rundown-view/rundown-view.module').then(module => module.RundownViewModule),
  },
  {
    path: `${Paths.STATUS}`,
    canActivate: [DesktopGuard],
    loadChildren: () => import('./status-overview/status-overview.module').then(module => module.StatusOverviewModule),
  },
  {
    path: `${Paths.STANDALONE_SHELF}`,
    loadChildren: () => import('./standalone-shelf/standalone-shelf.module').then(module => module.StandaloneShelfModule),
  },
]

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
