import { TypedEvent } from '../../event-system/abstractions/event-observer.service'
import { TriggerEventType } from './trigger-event-type'
import { Trigger } from '../../shared/models/trigger'

export interface TriggerEvent extends TypedEvent {
  type: TriggerEventType
}

export interface ActionTriggerCreatedEvent extends TriggerEvent {
  type: TriggerEventType.TRIGGER_CREATED
  actionTrigger: Trigger
}

export interface ActionTriggerUpdatedEvent extends TriggerEvent {
  type: TriggerEventType.TRIGGER_UPDATED
  actionTrigger: Trigger
}

export interface ActionTriggerDeletedEvent extends TriggerEvent {
  type: TriggerEventType.TRIGGER_DELETED
  actionTriggerId: string
}
