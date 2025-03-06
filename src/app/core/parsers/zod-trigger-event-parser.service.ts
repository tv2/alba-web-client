import { Injectable } from '@angular/core'
import { TriggerEventParser } from '../abstractions/trigger-event-parser'
import { TriggerCreatedEvent, TriggerDeletedEvent, TriggerUpdatedEvent } from '../models/trigger-event'
import * as zod from 'zod'
import { TriggerEventType } from '../models/trigger-event-type'
import { TriggerParser } from 'src/app/shared/abstractions/trigger-parser.service'

@Injectable()
export class ZodTriggerEventParser implements TriggerEventParser {
  constructor(private readonly actionTriggerParser: TriggerParser) {}
  public parseTriggerCreatedEvent(event: unknown): TriggerCreatedEvent {
    return zod
      .object({
        type: zod.literal(TriggerEventType.TRIGGER_CREATED),
        timestamp: zod.number(),
        trigger: zod
          .object({})
          .passthrough()
          .transform((trigger: unknown) => this.actionTriggerParser.parseTrigger(trigger)),
      })
      .parse(event)
  }

  public parseTriggerUpdatedEvent(event: unknown): TriggerUpdatedEvent {
    return zod
      .object({
        type: zod.literal(TriggerEventType.TRIGGER_UPDATED),
        timestamp: zod.number(),
        trigger: zod
          .object({})
          .passthrough()
          .transform((trigger: unknown) => this.actionTriggerParser.parseTrigger(trigger)),
      })
      .parse(event)
  }

  public parseTriggerDeletedEvent(event: unknown): TriggerDeletedEvent {
    return zod
      .object({
        type: zod.literal(TriggerEventType.TRIGGER_DELETED),
        timestamp: zod.number(),
        triggerId: zod.string(),
      })
      .parse(event)
  }
}
