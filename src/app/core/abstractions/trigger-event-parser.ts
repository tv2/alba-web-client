import { Injectable } from '@angular/core'
import { TriggerCreatedEvent, TriggerDeletedEvent, TriggerUpdatedEvent } from '../models/trigger-event'

@Injectable()
export abstract class TriggerEventParser {
  public abstract parseTriggerCreatedEvent(event: unknown): TriggerCreatedEvent
  public abstract parseTriggerUpdatedEvent(event: unknown): TriggerUpdatedEvent
  public abstract parseTriggerDeletedEvent(event: unknown): TriggerDeletedEvent
}
