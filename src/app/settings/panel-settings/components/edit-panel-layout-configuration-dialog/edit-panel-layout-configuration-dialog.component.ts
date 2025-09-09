import { Component, Inject } from '@angular/core'
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog'
import { PanelLayoutConfiguration } from '../../models/panel-layout-configuration'
import { EditPanelLayoutConfigurationComponent } from '../edit-panel-layout-configuration/edit-panel-layout-configuration.component';

@Component({
    // There is no selector because this component is only allowed to be called through the DialogService.
    templateUrl: './edit-panel-layout-configuration-dialog.component.html',
    standalone: true,
    imports: [EditPanelLayoutConfigurationComponent],
})
export class EditPanelLayoutConfigurationDialogComponent {
  public panelLayoutConfiguration: PanelLayoutConfiguration

  constructor(
    @Inject(MAT_DIALOG_DATA) panelLayoutConfiguration: PanelLayoutConfiguration | undefined,
    private readonly dialogRef: MatDialogRef<EditPanelLayoutConfigurationDialogComponent>
  ) {
    if (panelLayoutConfiguration) {
      this.panelLayoutConfiguration = panelLayoutConfiguration
    }
  }

  public closeDialog(panelLayoutConfiguration?: PanelLayoutConfiguration): void {
    this.dialogRef.close(panelLayoutConfiguration)
  }
}
