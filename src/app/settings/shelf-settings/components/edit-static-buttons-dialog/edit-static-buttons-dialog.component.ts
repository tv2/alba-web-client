import { Component, Inject } from '@angular/core'
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog'
import { SidebarContainerComponent } from '../../../../shared/components/sidebar-container/sidebar-container.component'
import { EditStaticButtonsComponent } from '../edit-static-buttons/edit-static-buttons.component'
import { StaticAction } from '../../../../shared/models/static-action'

@Component({
  templateUrl: './edit-static-buttons-dialog.component.html',
  imports: [SidebarContainerComponent, EditStaticButtonsComponent],
})
export class EditStaticButtonsDialogComponent {
  public readonly selectedStaticActions?: StaticAction[]

  constructor(
    @Inject(MAT_DIALOG_DATA) selectedStaticActions: StaticAction[],
    private readonly dialogRef: MatDialogRef<EditStaticButtonsDialogComponent>
  ) {
    this.selectedStaticActions = selectedStaticActions
  }

  public getTitle(): string {
    return $localize`edit-static-buttons-dialog.header`
  }

  public closeDialog(selectedStaticActions?: StaticAction[]): void {
    this.dialogRef.close(selectedStaticActions)
  }
}
