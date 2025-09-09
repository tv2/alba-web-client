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
import { PanelInputModifiersComponent } from './components/panel-input-modifiers/panel-input-modifiers.component'
import { PanelInputModifierParser } from './services/panel-input-modifier-parser.service'
import { PanelInputModifierStateService } from './services/panel-input-modifier-state.service'
import { PanelInputModifierEventObserver } from './services/panel-input-modifier-event-observer.service'
import { PanelInputModifierEventParser } from './services/panel-input-modifier-event-parser.service'
import { EditPanelInputModifierDialogComponent } from './components/edit-panel-input-modifier-dialog/edit-panel-input-modifier-dialog.component'
import { EditPanelInputModifierComponent } from './components/edit-panel-input-modifier/edit-panel-input-modifier.component'
import { PanelLayoutConfigurationsComponent } from './components/panel-layout-configurations/panel-layout-configurations.component'
import { CreatePanelLayoutConfigurationDialogComponent } from './components/create-panel-layout-configuration-dialog/create-panel-layout-configuration-dialog.component'
import { CreatePanelLayoutConfigurationComponent } from './components/create-panel-layout-configuration/create-panel-layout-configuration.component'
import { EditPanelLayoutConfigurationDialogComponent } from './components/edit-panel-layout-configuration-dialog/edit-panel-layout-configuration-dialog.component'
import { EditPanelLayoutConfigurationComponent } from './components/edit-panel-layout-configuration/edit-panel-layout-configuration.component'
import { SkaarhojMk48PanelComponent } from './components/visual-panel-implementations/skaarhoj-mk48-panel/skaarhoj-mk48-panel.component'
import { PanelDisplayInputComponent } from './components/visual-panel-implementations/panel-display-input/panel-display-input.component'
import { PanelButtonInputComponent } from './components/visual-panel-implementations/panel-button-input/panel-button-input.component'
import { PanelLedDisplayComponent } from './components/visual-panel-implementations/panel-led-display/panel-led-display.component'
import { PanelButtonWithDisplayComponent } from './components/visual-panel-implementations/panel-button-with-display/panel-button-with-display.component'
import { PanelInputComponent } from './components/visual-panel-implementations/panel-input/panel-input.component'
import { SkaarhojMkt1aPanelComponent } from './components/visual-panel-implementations/skaarhoj-mkt1a-panel/skaarhoj-mkt1a-panel.component'
import { PanelTBarInputComponent } from './components/visual-panel-implementations/panel-t-bar-input/panel-t-bar-input.component'
import { PanelInputConfigurationParser } from './services/panel-input-configuration-parser.service'
import { SkaarhojPanelService } from './services/skaarhoj-panel.service'
import { PanelInputConfigurationService } from './services/panel-input-configuration.service'
import { PanelFormService } from './services/panel-form.service'
import { PanelInputConfigurationSectionComponent } from './components/panel-input-configuration-section/panel-input-configuration-section.component'

const routes: Routes = [{ path: '', component: PanelSettingsPageComponent }]

@NgModule({
    imports: [CommonModule, RouterModule.forChild(routes), SharedModule, PanelSettingsPageComponent,
        PanelConfigurationsComponent,
        EditPanelConfigurationDialogComponent,
        EditPanelConfigurationComponent,
        PanelInputModifiersComponent,
        EditPanelInputModifierDialogComponent,
        EditPanelInputModifierComponent,
        PanelLayoutConfigurationsComponent,
        CreatePanelLayoutConfigurationDialogComponent,
        CreatePanelLayoutConfigurationComponent,
        EditPanelLayoutConfigurationDialogComponent,
        EditPanelLayoutConfigurationComponent,
        SkaarhojMk48PanelComponent,
        SkaarhojMkt1aPanelComponent,
        PanelDisplayInputComponent,
        PanelButtonInputComponent,
        PanelLedDisplayComponent,
        PanelButtonWithDisplayComponent,
        PanelInputComponent,
        PanelTBarInputComponent,
        PanelInputConfigurationSectionComponent],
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
        PanelInputConfigurationParser,
        PanelTypeAndModelValidatorService,
        PanelInputModifierParser,
        PanelInputModifierStateService,
        PanelInputModifierEventObserver,
        PanelInputModifierEventParser,
        SkaarhojPanelService,
        PanelInputConfigurationService,
        PanelFormService,
    ],
})
export class PanelSettingsModule {}
