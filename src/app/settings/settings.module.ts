import { NgModule } from '@angular/core'
import { SharedModule } from '../shared/shared.module'
import { SettingsRoutingModule } from './settings-routing.module'
import { SettingsComponent } from './components/settings/settings.component'
import { SettingsMenuComponent } from './components/settings-menu/settings-menu.component'
import { MatSidenavModule } from '@angular/material/sidenav'
import { MatToolbarModule } from '@angular/material/toolbar'
import { MatLegacyListModule as MatListModule } from '@angular/material/legacy-list'
import { SofieSettingsComponent } from './components/sofie-settings/sofie-settings.component'

@NgModule({
  declarations: [SettingsComponent, SettingsMenuComponent, SofieSettingsComponent],
  imports: [SettingsRoutingModule, SharedModule, MatSidenavModule, MatToolbarModule, MatListModule],
})
export class SettingsModule {}
