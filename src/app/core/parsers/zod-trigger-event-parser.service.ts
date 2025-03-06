import { Injectable } from '@angular/core'
import { TriggerEventParser } from '../abstractions/trigger-event-parser'
import { ActionTriggerCreatedEvent, ActionTriggerDeletedEvent, ActionTriggerUpdatedEvent } from '../models/trigger-event'
import * as zod from 'zod'
import { TriggerEventType } from '../models/trigger-event-type'
import { TriggerParser } from 'src/app/shared/abstractions/trigger-parser.service'

@Injectable()
export class ZodTriggerEventParser implements TriggerEventParser {
  constructor(private readonly actionTriggerParser: TriggerParser) {}
  public parseTriggerCreatedEvent(event: unknown): ActionTriggerCreatedEvent {
    return zod
      .object({
        type: zod.literal(TriggerEventType.TRIGGER_CREATED),
        timestamp: zod.number(),
        actionTrigger: zod
          .object({})
          .passthrough()
          .transform((actionTrigger: unknown) => this.actionTriggerParser.parseTrigger(actionTrigger)),
      })
      .parse(event)
  }

  public parseTriggerUpdatedEvent(event: unknown): ActionTriggerUpdatedEvent {
    return zod
      .object({
        type: zod.literal(TriggerEventType.TRIGGER_UPDATED),
        timestamp: zod.number(),
        actionTrigger: zod
          .object({})
          .passthrough()
          .transform((actionTrigger: unknown) => this.actionTriggerParser.parseTrigger(actionTrigger)),
      })
      .parse(event)
  }

  public parseTriggerDeletedEvent(event: unknown): ActionTriggerDeletedEvent {
    return zod
      .object({
        type: zod.literal(TriggerEventType.TRIGGER_DELETED),
        timestamp: zod.number(),
        actionTriggerId: zod.string(),
      })
      .parse(event)
  }
}
