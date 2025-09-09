import { Component, Inject } from '@angular/core'
import { EditKeyboardMappingResponse, EditKeyboardMappingComponent } from '../edit-keyboard-mapping/edit-keyboard-mapping.component'
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog'
import { KeyboardMapping } from '../../model/keyboard-mapping'
import { SidebarContainerComponent } from '../../../../shared/components/sidebar-container/sidebar-container.component';

@Component({
    // There is no selector because this component is only allowed to be called through the DialogService.
    templateUrl: './edit-keyboard-mapping-dialog.component.html',
    standalone: true,
    imports: [SidebarContainerComponent, EditKeyboardMappingComponent],
})
export class EditKeyboardMappingDialogComponent {
  public readonly keyboardMapping?: KeyboardMapping

  constructor(
    @Inject(MAT_DIALOG_DATA) keyboardMapping: KeyboardMapping | undefined,
    private readonly dialogRef: MatDialogRef<EditKeyboardMappingDialogComponent>
  ) {
    this.keyboardMapping = keyboardMapping
  }

  public getTitle(): string {
    return this.keyboardMapping ? $localize`edit-keyboard-mapping.edit` : $localize`edit-keyboard-mapping.create`
  }

  public closeDialog(editKeyboardMappingResponse?: EditKeyboardMappingResponse): void {
    this.dialogRef.close(editKeyboardMappingResponse)
  }
}
