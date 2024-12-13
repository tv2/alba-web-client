import { Component, OnInit } from '@angular/core'
import { PanelConfigurationService } from '../../services/panel-configuration.service'
import { PanelConfiguration } from '../../models/panel-configuration'
import { SofieTableHeader } from '../../../../shared/components/table/table.component'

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

  constructor(private readonly panelConfigurationService: PanelConfigurationService) {}

  public ngOnInit(): void {
    this.panelConfigurationService.getPanelConfigurations().subscribe(panelConfigurations => (this.panelConfigurations = panelConfigurations))
  }
}
