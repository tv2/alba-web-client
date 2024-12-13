import { Component, OnInit } from '@angular/core'
import { PanelConfiguration } from '../../models/panel-configuration'
import { SofieTableHeader } from '../../../../shared/components/table/table.component'
import { PanelConfigurationStateService } from '../../services/panel-configuration-state.service'

@Component({
  selector: 'sofie-panel-configurations',
  templateUrl: './panel-configurations.component.html',
  styleUrls: ['./panel-configurations.component.scss'],
})
export class PanelConfigurationsComponent implements OnInit {
  public readonly headers: SofieTableHeader<PanelConfiguration>[] = [
    {
      name: 'Type - Model',
      sortCallback: (a: PanelConfiguration, b: PanelConfiguration): number => `${a.type}-${a.model}`.localeCompare(`${b.type}-${b.model}`),
    },
    {
      name: 'Hostname',
      sortCallback: (a: PanelConfiguration, b: PanelConfiguration): number => a.hostname.localeCompare(b.hostname),
    },
  ]

  public panelConfigurations: PanelConfiguration[] = []

  constructor(private readonly panelConfigurationStateService: PanelConfigurationStateService) {}

  public ngOnInit(): void {
    this.panelConfigurationStateService.subscribeToPanelConfigurations().subscribe(panelConfigurations => (this.panelConfigurations = panelConfigurations))
  }
}
