import { Component, Inject } from '@angular/core'
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog'
import { PanelLayoutConfiguration } from '../../models/panel-layout-configuration'
import { SidebarContainerComponent } from '../../../../shared/components/sidebar-container/sidebar-container.component';
import { CreatePanelLayoutConfigurationComponent } from '../create-panel-layout-configuration/create-panel-layout-configuration.component';

@Component({
    // There is no selector because this component is only allowed to be called through the DialogService.
    templateUrl: './create-panel-layout-configuration-dialog.component.html',
    standalone: true,
    imports: [SidebarContainerComponent, CreatePanelLayoutConfigurationComponent],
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
