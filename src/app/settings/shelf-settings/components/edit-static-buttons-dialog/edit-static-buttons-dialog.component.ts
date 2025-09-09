import { Component, Inject } from '@angular/core'
import { Tv2Action } from '../../../../shared/models/tv2-action'
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog'
import { SidebarContainerComponent } from '../../../../shared/components/sidebar-container/sidebar-container.component';
import { EditStaticButtonsComponent } from '../edit-static-buttons/edit-static-buttons.component';

@Component({
    templateUrl: './edit-static-buttons-dialog.component.html',
    standalone: true,
    imports: [SidebarContainerComponent, EditStaticButtonsComponent],
})
export class EditStaticButtonsDialogComponent {
  public readonly selectedStaticActions?: Tv2Action[]

  constructor(
    @Inject(MAT_DIALOG_DATA) selectedStaticActions: Tv2Action[],
    private readonly dialogRef: MatDialogRef<EditStaticButtonsDialogComponent>
  ) {
    this.selectedStaticActions = selectedStaticActions
  }

  public getTitle(): string {
    return $localize`edit-static-buttons-dialog.header`
  }

  public closeDialog(selectedStaticActions?: Tv2Action[]): void {
    this.dialogRef.close(selectedStaticActions)
  }
}
