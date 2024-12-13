import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { PanelSettingsPageComponent } from './components/panel-settings-page/panel-settings-page.component'
import { RouterModule, Routes } from '@angular/router'
import { SharedModule } from '../../shared/shared.module'
import { PanelConfigurationsComponent } from './components/panel-configurations/panel-configurations.component'
import { PanelConfigurationHttpService } from './services/panel-configuration-http.service'
import { PanelConfigurationParser } from './services/panel-configuration-parser.service'
import { PanelConfigurationStateService } from './services/panel-configuration-state.service'
import { PanelConfigurationEventObserver } from './services/panel-configuration-event-observer.service'
import { PanelConfigurationEventParser } from './services/panel-configuration-event-parser.service'

const routes: Routes = [{ path: '', component: PanelSettingsPageComponent }]

@NgModule({
  declarations: [PanelSettingsPageComponent, PanelConfigurationsComponent],
  imports: [CommonModule, RouterModule.forChild(routes), SharedModule],
  providers: [PanelConfigurationHttpService, PanelConfigurationParser, PanelConfigurationStateService, PanelConfigurationEventObserver, PanelConfigurationEventParser],
})
export class PanelSettingsModule {}
