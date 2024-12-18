import { Component } from '@angular/core'
import { PanelLayoutConfiguration } from '../../models/panel-layout-configuration'
import { PanelLayoutConfigurationStateService } from '../../services/panel-layout-configuration-state.service'
import { SofieTableHeader } from '../../../../shared/components/table/table.component'

@Component({
  selector: 'sofie-panel-layout-configurations',
  templateUrl: './panel-layout-configurations.component.html',
  styleUrls: ['./panel-layout-configurations.component.scss'],
})
export class PanelLayoutConfigurationsComponent {
  public panelLayoutConfigurations: PanelLayoutConfiguration[] = []

  public readonly headers: SofieTableHeader<PanelLayoutConfiguration>[] = [
    {
      name: $localize`panel-layout-configuration.column-title.name`,
      sortCallback: (a: PanelLayoutConfiguration, b: PanelLayoutConfiguration): number => a.name.localeCompare(b.name),
    },
    {
      name: $localize`panel-layout-configuration.column-title.type-model`,
      sortCallback: (a: PanelLayoutConfiguration, b: PanelLayoutConfiguration): number => `${a.type}-${a.model}`.localeCompare(`${b.type}-${b.model}`),
    },
  ]

  constructor(panelLayoutConfigurationStateService: PanelLayoutConfigurationStateService) {
    panelLayoutConfigurationStateService.subscribeToPanelLayoutConfigurations(panelLayoutConfigurations => (this.panelLayoutConfigurations = panelLayoutConfigurations))
  }
}
