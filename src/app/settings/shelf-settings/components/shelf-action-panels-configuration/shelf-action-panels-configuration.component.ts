import { Component, Input, OnInit } from '@angular/core'
import { Icon, IconSize } from '../../../../shared/enums/icon'
import { ShelfActionPanelConfiguration, ShelfConfiguration } from '../../../../shared/models/shelf-configuration'
import { AlbaTableHeader, SortDirection, TableComponent } from '../../../../shared/components/table/table.component'
import { SelectOption } from '../../../../shared/models/select-option'
import { ConfigurationService } from '../../../../shared/services/configuration.service'
import { ConfigurationParser } from '../../../../shared/abstractions/configuration-parser.service'
import { DialogService } from '../../../../shared/services/dialog.service'
import { TranslatePlayoutContentTypePipe } from '../../../../shared/pipes/translate-action-type.pipe'
import { NotificationService } from '../../../../shared/services/notification.service'
import { DialogColorScheme, DialogSeverity } from '../../../../shared/components/confirmation-dialog/confirmation-dialog.component'
import { EditShelfActionPanelConfigurationDialogComponent } from '../edit-shelf-action-panel-confinguration-dialog/edit-shelf-action-panel-configuration-dialog.component'
import { PlayoutContentType } from '../../../../core/enums/playout-content-type'
import { CardComponent } from '../../../../shared/components/card/card.component';
import { TextInputComponent } from '../../../../shared/components/text-input/text-input.component';
import { MultiSelectComponent } from '../../../../shared/components/multi-select/multi-select.component';
import { SpacerComponent } from '../../../../shared/components/spacer/spacer.component';
import { ButtonGroupComponent } from '../../../../shared/components/button-group/button-group.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { JsonExportButtonComponent } from '../../../../shared/components/json-export-button/json-export-button.component';
import { JsonImportButtonComponent } from '../../../../shared/components/json-import-button/json-import-button.component';
import { NgIf, NgFor } from '@angular/common';
import { RoundedBoxComponent } from '../../../../shared/components/rounded-box/rounded-box.component';
import { IconButtonComponent } from '../../../../shared/components/icon-button/icon-button.component';
import { PlayoutContentColorClassPipe } from '../../../../shared/pipes/playout-content-color-class.pipe';

@Component({
    selector: 'alba-shelf-action-panels-configuration',
    templateUrl: './shelf-action-panels-configuration.component.html',
    styleUrls: ['./shelf-action-panels-configuration.component.scss'],
    standalone: true,
    imports: [
        CardComponent,
        TextInputComponent,
        MultiSelectComponent,
        SpacerComponent,
        ButtonGroupComponent,
        ButtonComponent,
        JsonExportButtonComponent,
        JsonImportButtonComponent,
        NgIf,
        TableComponent,
        NgFor,
        RoundedBoxComponent,
        IconButtonComponent,
        TranslatePlayoutContentTypePipe,
        PlayoutContentColorClassPipe,
    ],
})
export class ShelfActionPanelsConfigurationComponent implements OnInit {
  @Input()
  public shelfConfiguration: ShelfConfiguration

  protected readonly Icon = Icon
  protected readonly IconSize = IconSize
  protected readonly shelfConfigurationFileName: string = 'shelf-configuration'

  public selectedActionPanels: Set<ShelfActionPanelConfiguration> = new Set()

  public readonly headers: AlbaTableHeader<ShelfActionPanelConfiguration>[] = [
    {
      name: $localize`action-panel.panel-name.label`,
      sortCallback: (a: ShelfActionPanelConfiguration, b: ShelfActionPanelConfiguration): number => a.name.localeCompare(b.name),
    },
    {
      name: $localize`action-panel.rank.label`,
      sortCallback: (a: ShelfActionPanelConfiguration, b: ShelfActionPanelConfiguration): number => a.rank - b.rank,
      sortDirection: SortDirection.DESC,
    },
    {
      name: $localize`global.filters.label`,
      sortCallback: (a: ShelfActionPanelConfiguration, b: ShelfActionPanelConfiguration): number => a.actionFilter.toString().localeCompare(b.actionFilter.toString()),
    },
  ]

  public actionPanelNameSearchQuery: string
  public actionContentMultiSelectOptions: SelectOption<PlayoutContentType>[] = []

  private playoutContentSearchQuery: PlayoutContentType[] = []

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly configurationParser: ConfigurationParser,
    private readonly dialogService: DialogService,
    private readonly translationActionTypePipe: TranslatePlayoutContentTypePipe,
    private readonly notificationService: NotificationService
  ) {}

  public ngOnInit(): void {
    this.actionContentMultiSelectOptions = this.createActionContentMultiSelectOptions()
  }

  private createActionContentMultiSelectOptions(): SelectOption<PlayoutContentType>[] {
    return Object.values(PlayoutContentType).map(playoutContentType => {
      return {
        name: this.translationActionTypePipe.transform(playoutContentType),
        value: playoutContentType,
      }
    })
  }

  public deleteActionPanel(actionPanel: ShelfActionPanelConfiguration): void {
    this.dialogService.createConfirmDialog(
      $localize`global.delete.label`,
      $localize`action-panel.delete.confirmation`,
      $localize`global.delete.label`,
      () => {
        const index: number = this.shelfConfiguration.actionPanelConfigurations.indexOf(actionPanel)
        if (index < 0) {
          return
        }
        this.shelfConfiguration.actionPanelConfigurations.splice(index, 1)
        this.configurationService.updateShelfConfiguration(this.shelfConfiguration).subscribe()

        this.notificationService.createInfoNotification($localize`shelf-action-panel-settings-page.delete-action-panel.success ${actionPanel.name}`)
      },
      DialogColorScheme.LIGHT,
      DialogSeverity.DANGER
    )
  }

  public duplicateActionPanel(actionPanel: ShelfActionPanelConfiguration): void {
    const index: number = this.shelfConfiguration.actionPanelConfigurations.indexOf(actionPanel)
    if (index < 0) {
      return
    }
    const duplicatedActionPanel: ShelfActionPanelConfiguration = {
      id: '', // Backend will generate a random id
      name: actionPanel.name,
      rank: actionPanel.rank,
      actionFilter: actionPanel.actionFilter,
    }
    this.shelfConfiguration.actionPanelConfigurations.splice(index, 0, duplicatedActionPanel)
    this.configurationService.updateShelfConfiguration(this.shelfConfiguration).subscribe()
  }

  public openCreateActionPanel(): void {
    this.dialogService.openSidebarDialog(EditShelfActionPanelConfigurationDialogComponent, (createdActionPanel?: ShelfActionPanelConfiguration) => {
      if (!createdActionPanel) {
        return
      }
      this.shelfConfiguration.actionPanelConfigurations.push(createdActionPanel)
      this.configurationService.updateShelfConfiguration(this.shelfConfiguration).subscribe()

      this.notificationService.createInfoNotification($localize`shelf-action-panel-settings-page.create-action-panel.success ${createdActionPanel.name}`)
    })
  }

  public openEditActionPanel(actionPanel: ShelfActionPanelConfiguration): void {
    this.dialogService.openSidebarDialog(
      EditShelfActionPanelConfigurationDialogComponent,
      (updatedActionPanel?: ShelfActionPanelConfiguration) => {
        if (!updatedActionPanel) {
          return
        }
        const index: number = this.shelfConfiguration.actionPanelConfigurations.findIndex(panel => panel.id === updatedActionPanel.id)
        if (index < 0) {
          return
        }
        this.shelfConfiguration.actionPanelConfigurations.splice(index, 1, updatedActionPanel)
        this.configurationService.updateShelfConfiguration(this.shelfConfiguration).subscribe()

        this.notificationService.createInfoNotification($localize`shelf-action-panel-settings.page.update-action-panel.success ${updatedActionPanel.name}`)
      },
      actionPanel
    )
  }

  public shelfConfigurationUploaded(shelfConfiguration: ShelfConfiguration): void {
    this.configurationService.updateShelfConfiguration(shelfConfiguration).subscribe()
  }

  public validateShelfConfiguration(shelfConfiguration: ShelfConfiguration): boolean {
    try {
      return !!this.configurationParser.parseShelfConfiguration(shelfConfiguration)
    } catch {
      return false
    }
  }

  public deleteSelectedActionPanels(): void {
    this.dialogService.createConfirmDialog(
      $localize`global.delete.label`,
      $localize`action-panel.delete.confirmation`,
      $localize`global.delete.label`,
      () => {
        this.shelfConfiguration.actionPanelConfigurations = this.shelfConfiguration.actionPanelConfigurations.filter(actionPanel => !this.selectedActionPanels.has(actionPanel))
        this.selectedActionPanels.clear()
        this.configurationService.updateShelfConfiguration(this.shelfConfiguration).subscribe()

        this.notificationService.createInfoNotification($localize`shelf-action-panel-settings-page.selected-action-panels.deleted`)
      },
      DialogColorScheme.LIGHT,
      DialogSeverity.DANGER
    )
  }

  public updateActionContentQuery(playoutContentQuery: PlayoutContentType[]): void {
    this.playoutContentSearchQuery = playoutContentQuery
  }

  public doesActionPanelMatchSearchFilter(actionPanel: ShelfActionPanelConfiguration): boolean {
    const doesNameMatchSearchQuery: boolean = this.doesActionPanelMatchNameSearchQuery(actionPanel)
    const doesActionContentMatchSearchQuery: boolean = this.doesActionPanelMatchActionContentSearchQuery(actionPanel)
    return doesNameMatchSearchQuery && doesActionContentMatchSearchQuery
  }

  private doesActionPanelMatchNameSearchQuery(actionPanel: ShelfActionPanelConfiguration): boolean {
    if (!this.actionPanelNameSearchQuery) {
      return true
    }
    return actionPanel.name.toLowerCase().includes(this.actionPanelNameSearchQuery.toLowerCase())
  }

  private doesActionPanelMatchActionContentSearchQuery(actionPanel: ShelfActionPanelConfiguration): boolean {
    if (this.playoutContentSearchQuery.length === 0) {
      return true
    }
    return actionPanel.actionFilter.some(filter => this.playoutContentSearchQuery.includes(filter))
  }
}
