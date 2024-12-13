import { NgModule } from '@angular/core'
import { SharedModule } from '../shared/shared.module'
import { SettingsRoutingModule } from './settings-routing.module'
import { SettingsComponent } from './components/settings/settings.component'
import { SettingsMenuComponent } from './components/settings-menu/settings-menu.component'
import { SofieSettingsComponent } from './components/sofie-settings/sofie-settings.component'

@NgModule({
  declarations: [SettingsComponent, SettingsMenuComponent, SofieSettingsComponent],
  imports: [SettingsRoutingModule, SharedModule],
})
export class SettingsModule {}
