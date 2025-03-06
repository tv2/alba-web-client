import { Injectable } from '@angular/core'
import { ActionTriggerCreatedEvent, ActionTriggerDeletedEvent, ActionTriggerUpdatedEvent } from '../models/trigger-event'

@Injectable()
export abstract class TriggerEventParser {
  public abstract parseTriggerCreatedEvent(event: unknown): ActionTriggerCreatedEvent
  public abstract parseTriggerUpdatedEvent(event: unknown): ActionTriggerUpdatedEvent
  public abstract parseTriggerDeletedEvent(event: unknown): ActionTriggerDeletedEvent
}
