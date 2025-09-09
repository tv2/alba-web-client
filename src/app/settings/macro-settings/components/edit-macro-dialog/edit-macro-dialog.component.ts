import { Component, Inject } from '@angular/core'
import { Macro } from '../../../../shared/models/macro'
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog'
import { SidebarContainerComponent } from '../../../../shared/components/sidebar-container/sidebar-container.component';
import { EditMacroComponent } from '../edit-macro/edit-macro.component';

@Component({
    selector: 'alba-edit-macro-dialog',
    templateUrl: './edit-macro-dialog.component.html',
    standalone: true,
    imports: [SidebarContainerComponent, EditMacroComponent],
})
export class EditMacroDialogComponent {
  public macro?: Macro

  constructor(
    @Inject(MAT_DIALOG_DATA) macro: Macro | undefined,
    private readonly dialogRef: MatDialogRef<EditMacroDialogComponent>
  ) {
    this.macro = macro
  }

  public closeDialog(macro?: Macro): void {
    this.dialogRef.close(macro)
  }

  public getTitle(): string {
    return !this.macro ? $localize`edit-macro.dialog.title.create` : $localize`edit-macro.dialog.title.edit`
  }
}
