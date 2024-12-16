import { Component, Inject } from '@angular/core'
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog'
import { PanelLayoutConfiguration } from '../../models/panel-layout-configuration'

@Component({
  // There is no selector because this component is only allowed to be called through the DialogService.
  templateUrl: './create-panel-layout-configuration-dialog.component.html',
})
export class CreatePanelLayoutConfigurationDialogComponent {
  constructor(
    @Inject(MAT_DIALOG_DATA) _panelLayoutConfiguration: PanelLayoutConfiguration | undefined,
    private readonly dialogRef: MatDialogRef<CreatePanelLayoutConfigurationDialogComponent>
  ) {}

  public closeDialog(panelLayoutConfiguration?: PanelLayoutConfiguration): void {
    this.dialogRef.close(panelLayoutConfiguration)
  }
}
