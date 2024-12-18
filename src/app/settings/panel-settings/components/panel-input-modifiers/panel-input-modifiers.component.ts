import { Component, OnInit } from '@angular/core'
import { PanelInputModifier } from '../../models/panel-input-modifier'
import { PanelInputModifierStateService } from '../../services/panel-input-modifier-state.service'
import { SofieTableHeader } from '../../../../shared/components/table/table.component'
import { DialogService } from '../../../../shared/services/dialog.service'
import { EditPanelInputModifierDialogComponent } from '../edit-panel-input-modifier-dialog/edit-panel-input-modifier-dialog.component'

@Component({
  selector: 'sofie-panel-input-modifiers',
  templateUrl: './panel-input-modifiers.component.html',
  styleUrls: ['./panel-input-modifiers.component.scss'],
})
export class PanelInputModifiersComponent implements OnInit {
  public panelInputModifiers: PanelInputModifier[] = []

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
  }

  public openCreateModifier(): void {
    this.dialogService.openSidebarDialog(EditPanelInputModifierDialogComponent, (panelInputModifier?: PanelInputModifier) => {
      if (!panelInputModifier) {
        return
      }
      this.panelInputModifierStateService.createPanelInputModifier(panelInputModifier)
    })
  }
}
