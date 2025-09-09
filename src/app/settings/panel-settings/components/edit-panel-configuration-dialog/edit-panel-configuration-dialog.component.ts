import { Component, Inject } from '@angular/core'
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog'
import { PanelConfiguration } from '../../models/panel-configuration'
import { SidebarContainerComponent } from '../../../../shared/components/sidebar-container/sidebar-container.component';
import { EditPanelConfigurationComponent } from '../edit-panel-configuration/edit-panel-configuration.component';

@Component({
    // There is no selector because this component is only allowed to be called through the DialogService.
    templateUrl: './edit-panel-configuration-dialog.component.html',
    standalone: true,
    imports: [SidebarContainerComponent, EditPanelConfigurationComponent],
})
export class EditPanelConfigurationDialogComponent {
  public panelConfiguration?: PanelConfiguration

  constructor(
    @Inject(MAT_DIALOG_DATA) panelConfiguration: PanelConfiguration | undefined,
    private readonly dialogRef: MatDialogRef<EditPanelConfigurationDialogComponent>
  ) {
    this.panelConfiguration = panelConfiguration
  }

  public getTitle(): string {
    return this.panelConfiguration ? $localize`edit-panel-configuration.title.edit` : $localize`edit-panel-configuration.title.create`
  }

  public closeDialog(panelConfiguration?: PanelConfiguration): void {
    this.dialogRef.close(panelConfiguration)
  }
}
