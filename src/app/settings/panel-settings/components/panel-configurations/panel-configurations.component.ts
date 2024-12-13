import { Component, OnInit } from '@angular/core'
import { PanelConfiguration } from '../../models/panel-configuration'
import { SofieTableHeader } from '../../../../shared/components/table/table.component'
import { PanelConfigurationStateService } from '../../services/panel-configuration-state.service'
import { PanelLayoutConfigurationStateService } from '../../services/panel-layout-configuration-state.service'
import { PanelLayoutConfiguration } from '../../models/panel-layout-configuration'

@Component({
  selector: 'sofie-panel-configurations',
  templateUrl: './panel-configurations.component.html',
  styleUrls: ['./panel-configurations.component.scss'],
})
export class PanelConfigurationsComponent implements OnInit {
  public readonly headers: SofieTableHeader<PanelConfiguration>[] = [
    {
      name: $localize`settings.panel-configuration.type-model`,
      sortCallback: (a: PanelConfiguration, b: PanelConfiguration): number => `${a.type}-${a.model}`.localeCompare(`${b.type}-${b.model}`),
    },
    {
      name: $localize`settings.panel-configuration.hostname`,
      sortCallback: (a: PanelConfiguration, b: PanelConfiguration): number => a.hostname.localeCompare(b.hostname),
    },
    {
      name: $localize`settings.panel-configuration.panel-layout-configuration`,
      sortCallback: (a: PanelConfiguration, b: PanelConfiguration): number =>
        this.getPanelLayoutConfigurationNameForPanelConfiguration(a).localeCompare(this.getPanelLayoutConfigurationNameForPanelConfiguration(b)),
    },
  ]

  public panelConfigurations: PanelConfiguration[] = []
  public panelLayoutConfigurations: PanelLayoutConfiguration[] = []

  constructor(
    private readonly panelConfigurationStateService: PanelConfigurationStateService,
    private readonly panelLayoutConfigurationStateService: PanelLayoutConfigurationStateService
  ) {}

  public ngOnInit(): void {
    this.panelConfigurationStateService.subscribeToPanelConfigurations(panelConfigurations => (this.panelConfigurations = panelConfigurations))
    this.panelLayoutConfigurationStateService.subscribeToPanelLayoutConfigurations(panelLayoutConfigurations => (this.panelLayoutConfigurations = panelLayoutConfigurations))
  }

  public getPanelLayoutConfigurationNameForPanelConfiguration(panelConfiguration: PanelConfiguration): string {
    const panelLayoutConfiguration: PanelLayoutConfiguration | undefined = this.panelLayoutConfigurations.find(
      panelLayoutConfiguration => panelLayoutConfiguration.id === panelConfiguration.panelLayoutConfigurationId
    )
    if (!panelLayoutConfiguration) {
      return '---'
    }
    return panelLayoutConfiguration.name
  }
}
