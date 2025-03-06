import { TypedEvent } from '../../event-system/abstractions/event-observer.service'
import { TriggerEventType } from './trigger-event-type'
import { Trigger } from '../../shared/models/trigger'

export interface TriggerEvent extends TypedEvent {
  type: TriggerEventType
}

export interface TriggerCreatedEvent extends TriggerEvent {
  type: TriggerEventType.TRIGGER_CREATED
  trigger: Trigger
}

export interface TriggerUpdatedEvent extends TriggerEvent {
  type: TriggerEventType.TRIGGER_UPDATED
  trigger: Trigger
}

export interface TriggerDeletedEvent extends TriggerEvent {
  type: TriggerEventType.TRIGGER_DELETED
  triggerId: string
}
