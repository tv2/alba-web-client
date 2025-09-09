import { Component, OnDestroy, OnInit } from '@angular/core'
import { IngestHttpService } from '../../services/ingest-http.service'
import { InewsIngestQueueSubscription } from '../../models/inews-ingest-queue-subscription'
import { InewsIngestConfiguration } from '../../models/inews-ingest-configuration'
import { AlbaTableHeader, TableComponent } from '../../../../shared/components/table/table.component'
import { Icon, IconSize } from '../../../../shared/enums/icon'
import { DialogService } from '../../../../shared/services/dialog.service'
import { EditInewsIngestQueueSubscriptionDialogComponent } from '../edit-inews-ingest-queue-subscription-dialog/edit-inews-ingest-queue-subscription-dialog.component'
import { DialogColorScheme, DialogSeverity } from '../../../../shared/components/confirmation-dialog/confirmation-dialog.component'
import { IngestEventObserver } from '../../services/ingest-event-observer.service'
import { EventSubscription } from '../../../../event-system/abstractions/event-observer.service'
import { InewsIngestConfigurationUpdatedEvent, IngestHealthStatusEvent } from '../../models/ingest-event'
import { IngestHealthStatus } from '../../models/ingest-health-status'
import { Color } from '../../../../shared/enums/color'
import { CardComponent } from '../../../../shared/components/card/card.component';
import { SpacerComponent } from '../../../../shared/components/spacer/spacer.component';
import { PillComponent } from '../../../../shared/components/pill/pill.component';
import { ButtonGroupComponent } from '../../../../shared/components/button-group/button-group.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { NgIf } from '@angular/common';
import { IconButtonComponent } from '../../../../shared/components/icon-button/icon-button.component';

@Component({
    selector: 'alba-inews-ingest-settings-configuration',
    templateUrl: './inews-ingest-settings-configuration.component.html',
    styleUrls: ['./inews-ingest-settings-configuration.component.scss'],
    standalone: true,
    imports: [
        CardComponent,
        SpacerComponent,
        PillComponent,
        ButtonGroupComponent,
        ButtonComponent,
        TableComponent,
        NgIf,
        IconButtonComponent,
    ],
})
export class InewsIngestSettingsConfigurationComponent implements OnInit, OnDestroy {
  protected readonly Icon = Icon
  protected readonly IconSize = IconSize

  public ingestHealthStatus: IngestHealthStatus = IngestHealthStatus.UNKNOWN

  public inewsIngestQueueSubscriptions: InewsIngestQueueSubscription[] = []

  public readonly headers: AlbaTableHeader<InewsIngestQueueSubscription>[] = [
    {
      name: $localize`inews-ingest-configuration.table.queue-id.name`,
      sortCallback: (a: InewsIngestQueueSubscription, b: InewsIngestQueueSubscription): number => a.queueId.localeCompare(b.queueId),
    },
  ]

  private readonly eventSubscriptions: EventSubscription[] = []

  constructor(
    private readonly ingestHttpService: IngestHttpService,
    private readonly ingestEventObserver: IngestEventObserver,
    private readonly dialogService: DialogService
  ) {}

  public ngOnInit(): void {
    this.ingestHttpService.getInewsIngestConfiguration().subscribe((inewsIngestConfiguration: InewsIngestConfiguration) => {
      this.inewsIngestQueueSubscriptions = inewsIngestConfiguration.queueSubscriptions
    })

    this.ingestHttpService.getIngestHealthStatus().subscribe((ingestHealthStatus: IngestHealthStatus) => (this.ingestHealthStatus = ingestHealthStatus))

    this.subscribeToIngestEvents()
  }

  private subscribeToIngestEvents(): void {
    const ingestConfigurationUpdatedEventSubscription: EventSubscription = this.ingestEventObserver.subscribeToInewsIngestUpdatedEvents(
      (inewsIngestConfigurationUpdatedEvent: InewsIngestConfigurationUpdatedEvent) => {
        this.inewsIngestQueueSubscriptions = inewsIngestConfigurationUpdatedEvent.inewsIngestConfiguration.queueSubscriptions
      }
    )

    const ingestHealthStatusEventSubscription: EventSubscription = this.ingestEventObserver.subscribeToIngestHealthStatusEvents((ingestHealthStatusEvent: IngestHealthStatusEvent) => {
      this.ingestHealthStatus = ingestHealthStatusEvent.healthStatusCode
    })

    this.eventSubscriptions.push(ingestConfigurationUpdatedEventSubscription, ingestHealthStatusEventSubscription)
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
    this.ingestHttpService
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

  public get ingestGatewayStatusText(): string {
    switch (this.ingestHealthStatus) {
      case IngestHealthStatus.GOOD: {
        return $localize`inews-ingest-settings-configuration.ingest-gateway-connection.connected`
      }
      default: {
        return $localize`inews-ingest-settings-configuration.ingest-gateway-connection.not-connected`
      }
    }
  }

  public get ingestGatewayStatusTooltip(): string {
    switch (this.ingestHealthStatus) {
      case IngestHealthStatus.GOOD: {
        return $localize`inews-ingest-settings-configuration.ingest-health-status.good.tooltip`
      }
      case IngestHealthStatus.BAD: {
        return $localize`inews-ingest-settings-configuration.ingest-health-status.bad.tooltip`
      }
      default: {
        return $localize`inews-ingest-settings-configuration.ingest-health-status.unknown.tooltip`
      }
    }
  }

  public get ingestGatewayStatusColor(): Color {
    switch (this.ingestHealthStatus) {
      case IngestHealthStatus.GOOD: {
        return Color.SUCCESS
      }
      case IngestHealthStatus.BAD: {
        return Color.DANGER
      }
      default: {
        return Color.UNKNOWN
      }
    }
  }
}
