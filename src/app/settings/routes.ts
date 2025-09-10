import { Routes } from '@angular/router'
import { SettingsComponent } from './components/settings/settings.component'
import { SofieSettingsComponent } from './components/sofie-settings/sofie-settings.component'
import { SettingsPath } from './settings-path'

export const routes: Routes = [
  {
    path: '',
    component: SettingsComponent,
    children: [
      { path: SettingsPath.SETTINGS, redirectTo: SettingsPath.KEYBOARD_MAPPINGS, pathMatch: 'full' },
      { path: SettingsPath.KEYBOARD_MAPPINGS, loadChildren: () => import('./keyboard-mapping-settings/routes').then(({ routes }) => routes) },
      { path: SettingsPath.SHELF, loadChildren: () => import('./shelf-settings/routes').then(({ routes }) => routes) },
      { path: SettingsPath.PANEL, loadChildren: () => import('./panel-settings/routes').then(({ routes }) => routes) },
      { path: SettingsPath.MACROS, loadChildren: () => import('./macro-settings/routes').then(({ routes }) => routes) },
      { path: SettingsPath.INGEST, loadChildren: () => import('./ingest-settings/routes').then(({ routes }) => routes) },
      { path: SettingsPath.SOFIE_SETTINGS, component: SofieSettingsComponent },
    ],
  },
]
