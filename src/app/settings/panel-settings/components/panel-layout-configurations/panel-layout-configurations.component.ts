import { Component } from '@angular/core'
import { PanelLayoutConfiguration } from '../../models/panel-layout-configuration'
import { PanelLayoutConfigurationStateService } from '../../services/panel-layout-configuration-state.service'
import { SofieTableHeader } from '../../../../shared/components/table/table.component'
import { DialogService } from '../../../../shared/services/dialog.service'
import { CreatePanelLayoutConfigurationDialogComponent } from '../create-panel-layout-configuration-dialog/create-panel-layout-configuration-dialog.component'

@Component({
  selector: 'sofie-panel-layout-configurations',
  templateUrl: './panel-layout-configurations.component.html',
  styleUrls: ['./panel-layout-configurations.component.scss'],
})
export class PanelLayoutConfigurationsComponent {
  public panelLayoutConfigurations: PanelLayoutConfiguration[] = []

  public readonly headers: SofieTableHeader<PanelLayoutConfiguration>[] = [
    {
      name: $localize`panel-layout-configuration.column-title.type-model`,
      sortCallback: (a: PanelLayoutConfiguration, b: PanelLayoutConfiguration): number => `${a.type}-${a.model}`.localeCompare(`${b.type}-${b.model}`),
    },
    {
      name: $localize`panel-layout-configuration.column-title.name`,
      sortCallback: (a: PanelLayoutConfiguration, b: PanelLayoutConfiguration): number => a.name.localeCompare(b.name),
    },
  ]

  constructor(
    private readonly panelLayoutConfigurationStateService: PanelLayoutConfigurationStateService,
    private readonly dialogService: DialogService
  ) {
    this.panelLayoutConfigurationStateService.subscribeToPanelLayoutConfigurations(panelLayoutConfigurations => (this.panelLayoutConfigurations = panelLayoutConfigurations))
  }

  public openCreatePanelLayoutConfiguration(): void {
    this.dialogService.openSidebarDialog(CreatePanelLayoutConfigurationDialogComponent, (panelLayoutConfiguration?: PanelLayoutConfiguration) => {
      if (!panelLayoutConfiguration) {
        return
      }
      this.panelLayoutConfigurationStateService.createPanelLayoutConfiguration(panelLayoutConfiguration)
    })
  }
}
