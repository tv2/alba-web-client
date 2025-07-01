import { TypedEvent } from '../../../event-system/abstractions/event-observer.service'
import { IngestEventType } from './ingest-event-type'
import { InewsIngestConfiguration } from './inews-ingest-configuration'

export interface IngestEvent extends TypedEvent {
  type: IngestEventType
}

export interface InewsIngestConfigurationUpdatedEvent extends IngestEvent {
  type: IngestEventType.INEWS_INGEST_CONFIGURATION_UPDATED
  inewsIngestConfiguration: InewsIngestConfiguration
}
