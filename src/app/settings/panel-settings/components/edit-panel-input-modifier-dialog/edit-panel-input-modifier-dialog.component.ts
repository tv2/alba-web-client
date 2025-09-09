import { Component, Inject } from '@angular/core'
import { PanelInputModifier } from '../../models/panel-input-modifier'
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog'
import { SidebarContainerComponent } from '../../../../shared/components/sidebar-container/sidebar-container.component';
import { EditPanelInputModifierComponent } from '../edit-panel-input-modifier/edit-panel-input-modifier.component';

@Component({
    // There is no selector because this component is only allowed to be called through the DialogService.
    templateUrl: './edit-panel-input-modifier-dialog.component.html',
    standalone: true,
    imports: [SidebarContainerComponent, EditPanelInputModifierComponent],
})
export class EditPanelInputModifierDialogComponent {
  public panelInputModifier?: PanelInputModifier

  constructor(
    @Inject(MAT_DIALOG_DATA) panelInputModifier: PanelInputModifier | undefined,
    private readonly dialogRef: MatDialogRef<EditPanelInputModifierDialogComponent>
  ) {
    this.panelInputModifier = panelInputModifier
  }

  public getTitle(): string {
    return this.panelInputModifier ? $localize`edit-panel-input-modifier.title.edit` : $localize`edit-panel-input-modifier.title.create`
  }

  public closeDialog(panelInputModifier?: PanelInputModifier): void {
    this.dialogRef.close(panelInputModifier)
  }
}
