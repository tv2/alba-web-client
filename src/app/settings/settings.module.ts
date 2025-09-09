import { NgModule } from '@angular/core'
import { SharedModule } from '../shared/shared.module'
import { SettingsRoutingModule } from './settings-routing.module'
import { SettingsComponent } from './components/settings/settings.component'
import { SettingsMenuComponent } from './components/settings-menu/settings-menu.component'
import { SofieSettingsComponent } from './components/sofie-settings/sofie-settings.component'

@NgModule({
    imports: [SettingsRoutingModule, SharedModule, SettingsComponent, SettingsMenuComponent, SofieSettingsComponent],
})
export class SettingsModule {}
