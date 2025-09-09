import { Component } from '@angular/core'
import { PageComponent } from '../../../../shared/components/page/page.component';
import { PanelConfigurationsComponent } from '../panel-configurations/panel-configurations.component';
import { PanelLayoutConfigurationsComponent } from '../panel-layout-configurations/panel-layout-configurations.component';
import { PanelInputModifiersComponent } from '../panel-input-modifiers/panel-input-modifiers.component';

@Component({
    selector: 'alba-panel-settings-page',
    templateUrl: './panel-settings-page.component.html',
    styleUrls: ['./panel-settings-page.component.scss'],
    standalone: true,
    imports: [
        PageComponent,
        PanelConfigurationsComponent,
        PanelLayoutConfigurationsComponent,
        PanelInputModifiersComponent,
    ],
})
export class PanelSettingsPageComponent {}
