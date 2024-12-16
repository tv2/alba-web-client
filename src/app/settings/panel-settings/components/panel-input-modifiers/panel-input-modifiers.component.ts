import { Component, OnInit } from '@angular/core'
import { PanelInputModifier } from '../../models/panel-input-modifier'
import { PanelInputModifierStateService } from '../../services/panel-input-modifier-state.service'
import { SofieTableHeader } from '../../../../shared/components/table/table.component'
import { DialogService } from '../../../../shared/services/dialog.service'
import { EditPanelInputModifierDialogComponent } from '../edit-panel-input-modifier-dialog/edit-panel-input-modifier-dialog.component'
import { Icon, IconSize } from '../../../../shared/enums/icon'
import { DialogColorScheme, DialogSeverity } from '../../../../shared/components/confirmation-dialog/confirmation-dialog.component'

@Component({
  selector: 'sofie-panel-input-modifiers',
  templateUrl: './panel-input-modifiers.component.html',
  styleUrls: ['./panel-input-modifiers.component.scss'],
})
export class PanelInputModifiersComponent implements OnInit {
  protected readonly Icon = Icon
  protected readonly IconSize = IconSize

  public deleteTooltipMessage: string = $localize`panel-input-modifier.delete.tooltip`
  public disabledDeleteTooltipMessage: string = $localize`panel-input-modifier.delete.disabled.tooltip`

  public panelInputModifiers: PanelInputModifier[] = []
  public panelInputModifiersNotAbleToBeDeleted: PanelInputModifier[] = []

  public readonly headers: SofieTableHeader<PanelInputModifier>[] = [
    {
      name: $localize`panel-input-modifier.column-title.name`,
      sortCallback: (a: PanelInputModifier, b: PanelInputModifier): number => a.name.localeCompare(b.name),
    },
  ]

  constructor(
    private readonly panelInputModifierStateService: PanelInputModifierStateService,
    private readonly dialogService: DialogService
  ) {}

  public ngOnInit(): void {
    this.panelInputModifierStateService.subscribeToPanelInputModifiers(panelInputModifiers => (this.panelInputModifiers = panelInputModifiers))
    this.panelInputModifierStateService.subscribeToPanelInputModifiersNotAbleToBeDeleted(
      panelInputModifiersNotAbleToBeDeleted => (this.panelInputModifiersNotAbleToBeDeleted = panelInputModifiersNotAbleToBeDeleted)
    )
  }

  public openCreateModifier(): void {
    this.dialogService.openSidebarDialog(EditPanelInputModifierDialogComponent, (panelInputModifier?: PanelInputModifier) => {
      if (!panelInputModifier) {
        return
      }
      this.panelInputModifierStateService.createPanelInputModifier(panelInputModifier)
    })
  }

  public deletePanelInputModifier(panelInputModifier: PanelInputModifier): void {
    this.dialogService.createConfirmDialog(
      $localize`panel-input-modifier.confirm-delete.title`,
      $localize`panel-input-modifier.confirm-delete.message`,
      $localize`global.delete.label`,
      () => this.panelInputModifierStateService.deletePanelInputModifier(panelInputModifier),
      DialogColorScheme.LIGHT,
      DialogSeverity.DANGER
    )
  }

  public isDeleteDisabled(panelInputModifier: PanelInputModifier): boolean {
    return this.panelInputModifiersNotAbleToBeDeleted.includes(panelInputModifier)
  }
}
