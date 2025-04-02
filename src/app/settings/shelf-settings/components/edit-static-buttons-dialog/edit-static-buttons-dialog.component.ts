import { Component, Inject } from '@angular/core'
import { Tv2Binding } from '../../../../shared/models/tv2-action'
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog'

@Component({
  templateUrl: './edit-static-buttons-dialog.component.html',
})
export class EditStaticButtonsDialogComponent {
  public readonly selectedStaticActions?: Tv2Binding[]

  constructor(
    @Inject(MAT_DIALOG_DATA) selectedStaticActions: Tv2Binding[],
    private readonly dialogRef: MatDialogRef<EditStaticButtonsDialogComponent>
  ) {
    this.selectedStaticActions = selectedStaticActions
  }

  public getTitle(): string {
    return $localize`edit-static-buttons-dialog.header`
  }

  public closeDialog(selectedStaticActions?: Tv2Binding[]): void {
    this.dialogRef.close(selectedStaticActions)
  }
}
