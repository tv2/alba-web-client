import { Component, OnDestroy, OnInit } from '@angular/core'
import { InewsIngestConfigurationService } from '../../services/inews-ingest-configuration-service'
import { InewsIngestQueueSubscription } from '../../models/inews-ingest-queue-subscription'
import { InewsIngestConfiguration } from '../../models/inews-ingest-configuration'
import { AlbaTableHeader } from '../../../../shared/components/table/table.component'
import { Icon, IconSize } from '../../../../shared/enums/icon'
import { DialogService } from '../../../../shared/services/dialog.service'
import { EditInewsIngestQueueSubscriptionDialogComponent } from '../edit-inews-ingest-queue-subscription-dialog/edit-inews-ingest-queue-subscription-dialog.component'
import { DialogColorScheme, DialogSeverity } from '../../../../shared/components/confirmation-dialog/confirmation-dialog.component'
import { IngestEventObserver } from '../../services/ingest-event-observer.service'
import { EventSubscription } from '../../../../event-system/abstractions/event-observer.service'
import { InewsIngestConfigurationUpdatedEvent } from '../../models/ingest-event'

@Component({
  selector: 'alba-inews-ingest-settings-configuration',
  templateUrl: './inews-ingest-settings-configuration.component.html',
  styleUrls: ['./inews-ingest-settings-configuration.component.scss'],
})
export class InewsIngestSettingsConfigurationComponent implements OnInit, OnDestroy {
  protected readonly Icon = Icon
  protected readonly IconSize = IconSize

  public inewsIngestQueueSubscriptions: InewsIngestQueueSubscription[] = []

  public readonly headers: AlbaTableHeader<InewsIngestQueueSubscription>[] = [
    {
      name: $localize`inews-ingest-configuration.table.queue-id.name`,
      sortCallback: (a: InewsIngestQueueSubscription, b: InewsIngestQueueSubscription): number => a.queueId.localeCompare(b.queueId),
    },
    {
      name: $localize`inews-ingest-configuration.table.is-disabled.name`,
      sortCallback: (a: InewsIngestQueueSubscription, b: InewsIngestQueueSubscription): number => (a.isDisabled !== b.isDisabled ? 1 : 0),
    },
  ]

  private readonly eventSubscriptions: EventSubscription[] = []

  constructor(
    private readonly inewsIngestConfigurationService: InewsIngestConfigurationService,
    private readonly ingestEventObserver: IngestEventObserver,
    private readonly dialogService: DialogService
  ) {}

  public ngOnInit(): void {
    this.inewsIngestConfigurationService.getInewsIngestConfiguration().subscribe((inewsIngestConfiguration: InewsIngestConfiguration) => {
      this.inewsIngestQueueSubscriptions = inewsIngestConfiguration.queueSubscriptions
    })

    this.subscribeToIngestEvents()
  }

  private subscribeToIngestEvents(): void {
    const ingestConfigurationUpdatedEventSubscription: EventSubscription = this.ingestEventObserver.subscribeToInewsIngestUpdatedEvents(
      (inewsIngestConfigurationUpdatedEvent: InewsIngestConfigurationUpdatedEvent) => {
        this.inewsIngestQueueSubscriptions = inewsIngestConfigurationUpdatedEvent.inewsIngestConfiguration.queueSubscriptions
      }
    )
    this.eventSubscriptions.push(ingestConfigurationUpdatedEventSubscription)
  }

  public openCreateInewsIngestQueueSubscription(): void {
    this.dialogService.openSidebarDialog(EditInewsIngestQueueSubscriptionDialogComponent, inewsIngestQueueSubscription => {
      if (!inewsIngestQueueSubscription) {
        return
      }
      this.inewsIngestQueueSubscriptions.push(inewsIngestQueueSubscription)
      this.saveInewsIngestConfiguration()
    })
  }

  private saveInewsIngestConfiguration(): void {
    this.inewsIngestConfigurationService
      .saveInewsIngestConfiguration({
        queueSubscriptions: this.inewsIngestQueueSubscriptions,
      })
      .subscribe()
  }

  public openEditInewsIngestQueueSubscription(inewsIngestQueueSubscription: InewsIngestQueueSubscription, index: number): void {
    this.dialogService.openSidebarDialog(
      EditInewsIngestQueueSubscriptionDialogComponent,
      inewsIngestQueueSubscription => {
        if (!inewsIngestQueueSubscription) {
          return
        }
        this.inewsIngestQueueSubscriptions[index] = inewsIngestQueueSubscription
        this.saveInewsIngestConfiguration()
      },
      inewsIngestQueueSubscription
    )
  }

  public deleteInewsIngestQueueSubscription(index: number): void {
    this.dialogService.createConfirmDialog(
      $localize`inews-ingest-configuration.delete-dialog.title`,
      $localize`inews-ingest-configuration.delete-dialog.message`,
      $localize`global.delete.label`,
      () => {
        this.inewsIngestQueueSubscriptions.splice(index, 1)
        this.saveInewsIngestConfiguration()
      },
      DialogColorScheme.LIGHT,
      DialogSeverity.DANGER
    )
  }

  public ngOnDestroy(): void {
    this.eventSubscriptions.forEach(subscription => subscription.unsubscribe)
  }
}
