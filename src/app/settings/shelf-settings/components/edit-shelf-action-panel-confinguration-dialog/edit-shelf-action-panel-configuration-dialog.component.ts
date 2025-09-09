import { Component, Inject } from '@angular/core'
import { ShelfActionPanelConfiguration } from '../../../../shared/models/shelf-configuration'
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog'
import { SidebarContainerComponent } from '../../../../shared/components/sidebar-container/sidebar-container.component';
import { EditShelfActionPanelConfigurationComponent } from '../edit-shelf-action-panel-configuration/edit-shelf-action-panel-configuration.component';

@Component({
    // There is no selector because this component is only allowed to be called through the DialogService.
    templateUrl: './edit-shelf-action-panel-configuration-dialog.component.html',
    standalone: true,
    imports: [SidebarContainerComponent, EditShelfActionPanelConfigurationComponent],
})
export class EditShelfActionPanelConfigurationDialogComponent {
  public actionPanel?: ShelfActionPanelConfiguration

  constructor(
    @Inject(MAT_DIALOG_DATA) actionPanel: ShelfActionPanelConfiguration | undefined,
    private readonly dialogRef: MatDialogRef<EditShelfActionPanelConfigurationDialogComponent>
  ) {
    this.actionPanel = actionPanel
  }

  public getTitle(): string {
    return this.actionPanel ? $localize`edit-shelf-action-panel-configuration.edit` : $localize`edit-shelf-action-panel-configuration.create`
  }

  public closeDialog(actionPanel?: ShelfActionPanelConfiguration): void {
    this.dialogRef.close(actionPanel)
  }
}
