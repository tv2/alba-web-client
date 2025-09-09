import { Component, Inject } from '@angular/core'
import { InewsIngestQueueSubscription } from '../../models/inews-ingest-queue-subscription'
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog'
import { EditMacroDialogComponent } from '../../../macro-settings/components/edit-macro-dialog/edit-macro-dialog.component'
import { SidebarContainerComponent } from '../../../../shared/components/sidebar-container/sidebar-container.component';
import { EditInewsIngestQueueSubscriptionComponent } from '../edit-inews-ingest-queue-subscription/edit-inews-ingest-queue-subscription.component';

@Component({
    selector: 'alba-edit-inews-ingest-queue-subscription-dialog',
    templateUrl: './edit-inews-ingest-queue-subscription-dialog.component.html',
    styleUrls: ['./edit-inews-ingest-queue-subscription-dialog.component.scss'],
    standalone: true,
    imports: [SidebarContainerComponent, EditInewsIngestQueueSubscriptionComponent],
})
export class EditInewsIngestQueueSubscriptionDialogComponent {
  public inewsIngestQueueSubscription?: InewsIngestQueueSubscription

  constructor(
    @Inject(MAT_DIALOG_DATA) inewsIngestQueueSubscription: InewsIngestQueueSubscription | undefined,
    private readonly dialogRef: MatDialogRef<EditMacroDialogComponent>
  ) {
    this.inewsIngestQueueSubscription = inewsIngestQueueSubscription
  }

  public closeDialog(inewsIngestQueueSubscription?: InewsIngestQueueSubscription): void {
    this.dialogRef.close(inewsIngestQueueSubscription)
  }

  public getTitle(): string {
    return !this.inewsIngestQueueSubscription ? $localize`edit-inews-ingest-queue-subscription-dialog.title.create` : $localize`edit-inews-ingest-queue-subscription-dialog.title.edit`
  }
}
