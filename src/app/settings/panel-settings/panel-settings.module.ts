import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { PanelSettingsPageComponent } from './components/panel-settings-page/panel-settings-page.component'
import { RouterModule, Routes } from '@angular/router'
import { SharedModule } from '../../shared/shared.module'
import { PanelConfigurationsComponent } from './components/panel-configurations/panel-configurations.component'
import { PanelHttpService } from './services/panel-http.service'
import { PanelConfigurationParser } from './services/panel-configuration-parser.service'
import { PanelConfigurationStateService } from './services/panel-configuration-state.service'
import { PanelConfigurationEventObserver } from './services/panel-configuration-event-observer.service'
import { PanelConfigurationEventParser } from './services/panel-configuration-event-parser.service'
import { PanelLayoutConfigurationParser } from './services/panel-layout-configuration-parser.service'
import { PanelLayoutConfigurationEventParser } from './services/panel-layout-configuration-event-parser.service'
import { PanelLayoutConfigurationStateService } from './services/panel-layout-configuration-state.service'
import { PanelLayoutConfigurationEventObserver } from './services/panel-layout-configuration-event-observer.service'
import { EditPanelConfigurationDialogComponent } from './components/edit-panel-configuration-dialog/edit-panel-configuration-dialog.component'
import { EditPanelConfigurationComponent } from './components/edit-panel-configuration/edit-panel-configuration.component'
import { PanelTypeAndModelValidatorService } from './services/panel-type-and-model-validator.service'

const routes: Routes = [{ path: '', component: PanelSettingsPageComponent }]

@NgModule({
  declarations: [PanelSettingsPageComponent, PanelConfigurationsComponent, EditPanelConfigurationDialogComponent, EditPanelConfigurationComponent],
  imports: [CommonModule, RouterModule.forChild(routes), SharedModule],
  providers: [
    PanelHttpService,
    PanelConfigurationParser,
    PanelConfigurationStateService,
    PanelConfigurationEventObserver,
    PanelConfigurationEventParser,
    PanelLayoutConfigurationParser,
    PanelLayoutConfigurationEventParser,
    PanelLayoutConfigurationStateService,
    PanelLayoutConfigurationEventObserver,
    PanelTypeAndModelValidatorService,
  ],
})
export class PanelSettingsModule {}
