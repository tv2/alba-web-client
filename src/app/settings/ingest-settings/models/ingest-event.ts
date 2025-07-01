import { TypedEvent } from '../../../event-system/abstractions/event-observer.service'
import { IngestEventType } from './ingest-event-type'
import { InewsIngestConfiguration } from './inews-ingest-configuration'
import { IngestHealthStatus } from './ingest-health-status'

export interface IngestEvent extends TypedEvent {
  type: IngestEventType
}

export interface InewsIngestConfigurationUpdatedEvent extends IngestEvent {
  type: IngestEventType.INEWS_INGEST_CONFIGURATION_UPDATED
  inewsIngestConfiguration: InewsIngestConfiguration
}

export interface IngestHealthStatusEvent extends IngestEvent {
  type: IngestEventType.HEALTH_STATUS
  healthStatusCode: IngestHealthStatus
}
