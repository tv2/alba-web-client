import { Component, OnInit } from '@angular/core'
import { PanelConfiguration } from '../../models/panel-configuration'
import { AlbaTableHeader, TableComponent } from '../../../../shared/components/table/table.component'
import { PanelConfigurationStateService } from '../../services/panel-configuration-state.service'
import { PanelLayoutConfigurationStateService } from '../../services/panel-layout-configuration-state.service'
import { PanelLayoutConfiguration } from '../../models/panel-layout-configuration'
import { Icon, IconSize } from '../../../../shared/enums/icon'
import { DialogService } from '../../../../shared/services/dialog.service'
import { DialogColorScheme, DialogSeverity } from '../../../../shared/components/confirmation-dialog/confirmation-dialog.component'
import { EditPanelConfigurationDialogComponent } from '../edit-panel-configuration-dialog/edit-panel-configuration-dialog.component'
import { CardComponent } from '../../../../shared/components/card/card.component';
import { SpacerComponent } from '../../../../shared/components/spacer/spacer.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { ButtonGroupComponent } from '../../../../shared/components/button-group/button-group.component';
import { IconButtonComponent } from '../../../../shared/components/icon-button/icon-button.component';

@Component({
    selector: 'alba-panel-configurations',
    templateUrl: './panel-configurations.component.html',
    styleUrls: ['./panel-configurations.component.scss'],
    standalone: true,
    imports: [
        CardComponent,
        SpacerComponent,
        ButtonComponent,
        TableComponent,
        ButtonGroupComponent,
        IconButtonComponent,
    ],
})
export class PanelConfigurationsComponent implements OnInit {
  protected readonly Icon = Icon
  protected readonly IconSize = IconSize

  public readonly editTooltipMessage: string = $localize`panel-configuration.edit.tooltip`
  public readonly deleteTooltipMessage: string = $localize`panel-configuration.delete.tooltip`

  public readonly headers: AlbaTableHeader<PanelConfiguration>[] = [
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
    {
      name: $localize`settings.panel-configuration.is-disabled`,
      sortCallback: (a: PanelConfiguration, b: PanelConfiguration): number => `${a.isDisabled}`.localeCompare(`${b.isDisabled}`),
    },
  ]

  public panelConfigurations: PanelConfiguration[] = []
  public panelLayoutConfigurations: PanelLayoutConfiguration[] = []

  constructor(
    private readonly panelConfigurationStateService: PanelConfigurationStateService,
    private readonly panelLayoutConfigurationStateService: PanelLayoutConfigurationStateService,
    private readonly dialogService: DialogService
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

  public deletePanelConfiguration(panelConfiguration: PanelConfiguration): void {
    this.dialogService.createConfirmDialog(
      $localize`panel-configuration.confirm-delete.title`,
      $localize`panel-configuration.confirm-delete.message`,
      $localize`global.delete.label`,
      () => this.panelConfigurationStateService.deletePanelConfiguration(panelConfiguration),
      DialogColorScheme.LIGHT,
      DialogSeverity.DANGER
    )
  }

  public openCreatePanel(): void {
    this.dialogService.openSidebarDialog(EditPanelConfigurationDialogComponent, (panelConfiguration?: PanelConfiguration) => {
      if (!panelConfiguration) {
        return
      }
      this.panelConfigurationStateService.createPanelConfiguration(panelConfiguration)
    })
  }

  public openEditPanelConfiguration(panelConfiguration: PanelConfiguration): void {
    this.dialogService.openSidebarDialog(
      EditPanelConfigurationDialogComponent,
      (panelConfiguration?: PanelConfiguration) => {
        if (!panelConfiguration) {
          return
        }
        this.panelConfigurationStateService.updatePanelConfiguration(panelConfiguration)
      },
      panelConfiguration
    )
  }

  public getLocalizedIsDisabledText(value: boolean): string {
    return value ? $localize`global.yes` : $localize`global.no`
  }
}
