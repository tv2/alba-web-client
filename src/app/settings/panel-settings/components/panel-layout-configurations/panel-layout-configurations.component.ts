import { Component, OnInit } from '@angular/core'
import { PanelLayoutConfiguration } from '../../models/panel-layout-configuration'
import { PanelLayoutConfigurationStateService } from '../../services/panel-layout-configuration-state.service'
import { AlbaTableHeader, TableComponent } from '../../../../shared/components/table/table.component'
import { DialogService } from '../../../../shared/services/dialog.service'
import { CreatePanelLayoutConfigurationDialogComponent } from '../create-panel-layout-configuration-dialog/create-panel-layout-configuration-dialog.component'
import { Icon, IconSize } from '../../../../shared/enums/icon'
import { DialogColorScheme, DialogSeverity } from '../../../../shared/components/confirmation-dialog/confirmation-dialog.component'
import { EditPanelLayoutConfigurationDialogComponent } from '../edit-panel-layout-configuration-dialog/edit-panel-layout-configuration-dialog.component'
import { PanelLayoutConfigurationParser } from '../../services/panel-layout-configuration-parser.service'
import { CardComponent } from '../../../../shared/components/card/card.component';
import { SpacerComponent } from '../../../../shared/components/spacer/spacer.component';
import { ButtonGroupComponent } from '../../../../shared/components/button-group/button-group.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { JsonExportButtonComponent } from '../../../../shared/components/json-export-button/json-export-button.component';
import { JsonImportButtonComponent } from '../../../../shared/components/json-import-button/json-import-button.component';
import { IconButtonComponent } from '../../../../shared/components/icon-button/icon-button.component';

@Component({
    selector: 'alba-panel-layout-configurations',
    templateUrl: './panel-layout-configurations.component.html',
    styleUrls: ['./panel-layout-configurations.component.scss'],
    standalone: true,
    imports: [
        CardComponent,
        SpacerComponent,
        ButtonGroupComponent,
        ButtonComponent,
        JsonExportButtonComponent,
        JsonImportButtonComponent,
        TableComponent,
        IconButtonComponent,
    ],
})
export class PanelLayoutConfigurationsComponent implements OnInit {
  protected readonly Icon = Icon
  protected readonly IconSize = IconSize
  protected readonly panelLayoutConfigurationFileName: string = 'panel-layout-configurations'

  protected readonly importInfoMessage: string = $localize`panel-layout-configuration.import.info-message`
  protected readonly editTooltipMessage: string = $localize`panel-layout-configuration.edit.tooltip`
  protected readonly deleteTooltipMessage: string = $localize`panel-layout-configuration.delete.tooltip`
  protected readonly disabledDeleteTooltipMessage: string = $localize`panel-layout-configuration.delete.disabled.tooltip`

  public panelLayoutConfigurations: PanelLayoutConfiguration[] = []
  private nonDeletablePanelLayoutConfigurations: PanelLayoutConfiguration[] = []

  public readonly headers: AlbaTableHeader<PanelLayoutConfiguration>[] = [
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
    private readonly dialogService: DialogService,
    private readonly panelLayoutConfigurationParser: PanelLayoutConfigurationParser
  ) {}

  public ngOnInit(): void {
    this.panelLayoutConfigurationStateService.subscribeToPanelLayoutConfigurations(panelLayoutConfigurations => (this.panelLayoutConfigurations = panelLayoutConfigurations))
    this.panelLayoutConfigurationStateService.subscribeToNonDeletablePanelLayoutConfigurations(
      nonDeletablePanelLayoutConfigurations => (this.nonDeletablePanelLayoutConfigurations = nonDeletablePanelLayoutConfigurations)
    )
  }

  public openCreatePanelLayoutConfiguration(): void {
    this.dialogService.openSidebarDialog(CreatePanelLayoutConfigurationDialogComponent, (panelLayoutConfiguration?: PanelLayoutConfiguration) => {
      if (!panelLayoutConfiguration) {
        return
      }
      this.panelLayoutConfigurationStateService.createPanelLayoutConfiguration(panelLayoutConfiguration)
    })
  }

  public deletePanelLayoutConfiguration(panelLayoutConfiguration: PanelLayoutConfiguration): void {
    this.dialogService.createConfirmDialog(
      $localize`panel-layout-configuration.confirm-delete.title`,
      $localize`panel-layout-configuration.confirm-delete.message`,
      $localize`global.delete.label`,
      () => this.panelLayoutConfigurationStateService.deletePanelLayoutConfiguration(panelLayoutConfiguration),
      DialogColorScheme.LIGHT,
      DialogSeverity.DANGER
    )
  }

  public isDeleteDisabled(panelLayoutConfiguration: PanelLayoutConfiguration): boolean {
    return this.nonDeletablePanelLayoutConfigurations.includes(panelLayoutConfiguration)
  }

  public openEditPanelLayoutConfiguration(panelLayoutConfiguration: PanelLayoutConfiguration): void {
    this.dialogService.openDialog(
      EditPanelLayoutConfigurationDialogComponent,
      (panelLayoutConfiguration?: PanelLayoutConfiguration) => {
        if (!panelLayoutConfiguration) {
          return
        }
        this.panelLayoutConfigurationStateService.updatePanelLayoutConfiguration(panelLayoutConfiguration)
      },
      panelLayoutConfiguration
    )
  }

  public saveImportedPanelLayoutConfigurations(panelLayoutConfigurations: PanelLayoutConfiguration[]): void {
    panelLayoutConfigurations.forEach(panelLayoutConfiguration => {
      const doesPanelLayoutConfigurationAlreadyExist: boolean = this.panelLayoutConfigurations.some(
        existingPanelLayoutConfiguration => existingPanelLayoutConfiguration.id === panelLayoutConfiguration.id
      )
      if (doesPanelLayoutConfigurationAlreadyExist) {
        this.panelLayoutConfigurationStateService.updatePanelLayoutConfiguration(panelLayoutConfiguration)
      } else {
        this.panelLayoutConfigurationStateService.createPanelLayoutConfiguration(panelLayoutConfiguration)
      }
    })
  }

  public validatePanelLayoutConfigurations(panelLayoutConfigurations: PanelLayoutConfiguration[]): boolean {
    try {
      return !!this.panelLayoutConfigurationParser.parsePanelLayoutConfigurations(panelLayoutConfigurations)
    } catch {
      return false
    }
  }
}
