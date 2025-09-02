import { Injectable } from '@angular/core'
import { IngestParser } from './ingest-parser.service'
import { InewsIngestConfigurationUpdatedEvent, IngestHealthStatusEvent } from '../models/ingest-event'
import * as zod from 'zod'
import { IngestEventType } from '../models/ingest-event-type'
import { IngestHealthStatus } from '../models/ingest-health-status'

@Injectable()
export class IngestEventParser {
  constructor(private readonly inewsIngestConfigurationParser: IngestParser) {}

  public parseInewsIngestConfigurationUpdatedEvent(event: unknown): InewsIngestConfigurationUpdatedEvent {
    return zod
      .object({
        type: zod.literal(IngestEventType.INEWS_INGEST_CONFIGURATION_UPDATED),
        timestamp: zod.number(),
        inewsIngestConfiguration: zod
          .object({})
          .passthrough()
          .transform((inewsIngestConfiguration: unknown) => this.inewsIngestConfigurationParser.parseInewsIngestConfiguration(inewsIngestConfiguration)),
      })
      .parse(event)
  }

  public parseIngestHealthStatusEvent(event: unknown): IngestHealthStatusEvent {
    return zod
      .object({
        type: zod.literal(IngestEventType.HEALTH_STATUS),
        timestamp: zod.number(),
        healthStatusCode: zod.nativeEnum(IngestHealthStatus),
      })
      .parse(event)
  }
}
