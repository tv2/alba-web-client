import { Injectable } from '@angular/core'
import { EventConsumer, EventObserver, EventSubscription, TypedEvent } from '../../../event-system/abstractions/event-observer.service'
import { IngestEventParser } from './ingest-event-parser.service'
import { InewsIngestConfigurationUpdatedEvent, IngestHealthStatusEvent } from '../models/ingest-event'
import { IngestEventType } from '../models/ingest-event-type'
import { Logger } from '../../../core/abstractions/logger.service'

@Injectable()
export class IngestEventObserver {
  private readonly logger: Logger

  constructor(
    private readonly eventObserver: EventObserver,
    private readonly ingestEventParser: IngestEventParser,
    logger: Logger
  ) {
    this.logger = logger.tag(IngestEventObserver.name)
  }

  public subscribeToInewsIngestUpdatedEvents(onUpdated: (event: InewsIngestConfigurationUpdatedEvent) => void): EventSubscription {
    return this.eventObserver.subscribe(
      IngestEventType.INEWS_INGEST_CONFIGURATION_UPDATED,
      this.createEventValidatingConsumer(onUpdated, this.ingestEventParser.parseInewsIngestConfigurationUpdatedEvent.bind(this.ingestEventParser))
    )
  }

  public subscribeToIngestHealthStatusEvents(onHealthStatusEvent: (event: IngestHealthStatusEvent) => void): EventSubscription {
    return this.eventObserver.subscribe(
      IngestEventType.HEALTH_STATUS,
      this.createEventValidatingConsumer(onHealthStatusEvent, this.ingestEventParser.parseIngestHealthStatusEvent.bind(this.ingestEventParser))
    )
  }

  private createEventValidatingConsumer<T>(consumer: (event: T) => void, parser: (maybeEvent: unknown) => T): EventConsumer {
    return (event: TypedEvent) => {
      try {
        const activationEvent: T = parser(event)
        consumer(activationEvent)
      } catch (error) {
        this.logger.data({ error, event }).error('Failed to parse Macro event.')
      }
    }
  }
}
