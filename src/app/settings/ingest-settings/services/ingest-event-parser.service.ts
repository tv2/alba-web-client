import { Injectable } from '@angular/core'
import { InewsIngestConfigurationParser } from './inews-ingest-configuration-parser'
import { InewsIngestConfigurationUpdatedEvent } from '../models/ingest-event'
import * as zod from 'zod'
import { IngestEventType } from '../models/ingest-event-type'

@Injectable()
export class IngestEventParser {
  constructor(private readonly inewsIngestConfigurationParser: InewsIngestConfigurationParser) {}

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
}
