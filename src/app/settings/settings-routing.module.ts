import { NgModule } from '@angular/core'
import { RouterModule, Routes } from '@angular/router'
import { SettingsComponent } from './components/settings/settings.component'
import { SofieSettingsComponent } from './components/sofie-settings/sofie-settings.component'

export enum SettingsPath {
  SETTINGS = '',
  KEYBOARD_MAPPINGS = 'keyboard-mappings',
  SHELF = 'shelf',
  PANEL = 'panel',
  MACROS = 'macros',
  INGEST = 'ingest',
  SOFIE_SETTINGS = 'sofie-settings',
}

const routes: Routes = [
  {
    path: '',
    component: SettingsComponent,
    children: [
      { path: SettingsPath.SETTINGS, redirectTo: SettingsPath.KEYBOARD_MAPPINGS, pathMatch: 'full' },
      { path: SettingsPath.KEYBOARD_MAPPINGS, loadChildren: () => import('./keyboard-mapping-settings/keyboard-mapping-settings.module').then(module => module.KeyboardMappingSettingsModule) },
      { path: SettingsPath.SHELF, loadChildren: () => import('./shelf-settings/shelf-settings.module').then(module => module.ShelfSettingsModule) },
      { path: SettingsPath.PANEL, loadChildren: () => import('./panel-settings/panel-settings.module').then(module => module.PanelSettingsModule) },
      { path: SettingsPath.MACROS, loadChildren: () => import('./macro-settings/macro-settings.module').then(module => module.MacroSettingsModule) },
      { path: SettingsPath.INGEST, loadChildren: () => import('./ingest-settings/ingest-settings.module').then(module => module.IngestSettingsModule) },
      { path: SettingsPath.SOFIE_SETTINGS, component: SofieSettingsComponent },
    ],
  },
]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SettingsRoutingModule {}
