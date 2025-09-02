import * as zod from 'zod'
import { InewsIngestConfiguration } from '../models/inews-ingest-configuration'
import { Injectable } from '@angular/core'
import { IngestHealthStatus } from '../models/ingest-health-status'

@Injectable()
export class IngestParser {
  private readonly inewsIngestQueueSubscriptionParser = zod.object({
    queueId: zod.string(),
    isDisabled: zod.boolean(),
  })

  private readonly inewsIngestConfigurationParser = zod.object({
    queueSubscriptions: zod.array(this.inewsIngestQueueSubscriptionParser).default([]),
  })

  public parseInewsIngestConfiguration(inewsIngestConfiguration: unknown): InewsIngestConfiguration {
    return this.inewsIngestConfigurationParser.parse(inewsIngestConfiguration)
  }

  public parseIngestHealthStatus(ingestHealthStatus: unknown): IngestHealthStatus {
    return zod.nativeEnum(IngestHealthStatus).parse(ingestHealthStatus)
  }
}
