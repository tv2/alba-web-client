import { Injectable } from '@angular/core'
import { EventConsumer, EventObserver, EventSubscription, TypedEvent } from '../../event-system/abstractions/event-observer.service'
import { ActionTriggerCreatedEvent, ActionTriggerDeletedEvent, ActionTriggerUpdatedEvent } from '../models/trigger-event'
import { TriggerEventType } from '../models/trigger-event-type'
import { TriggerEventParser } from '../abstractions/trigger-event-parser'
import { Logger } from '../abstractions/logger.service'

@Injectable()
export class ActionTriggerEventObserver {
  private readonly logger: Logger

  constructor(
    private readonly eventObserver: EventObserver,
    private readonly actionTriggerEventParser: TriggerEventParser,
    logger: Logger
  ) {
    this.logger = logger.tag('ActionTriggerEventObserver')
  }

  public subscribeToActionTriggerCreated(onCreated: (event: ActionTriggerCreatedEvent) => void): EventSubscription {
    return this.eventObserver.subscribe(
      TriggerEventType.TRIGGER_CREATED,
      this.createEventValidatingConsumer(onCreated, this.actionTriggerEventParser.parseTriggerCreatedEvent.bind(this.actionTriggerEventParser))
    )
  }

  public subscribeToActionTriggerUpdated(onUpdated: (event: ActionTriggerUpdatedEvent) => void): EventSubscription {
    return this.eventObserver.subscribe(
      TriggerEventType.TRIGGER_UPDATED,
      this.createEventValidatingConsumer(onUpdated, this.actionTriggerEventParser.parseTriggerUpdatedEvent.bind(this.actionTriggerEventParser))
    )
  }

  public subscribeToActionTriggerDeleted(onDeleted: (event: ActionTriggerDeletedEvent) => void): EventSubscription {
    return this.eventObserver.subscribe(
      TriggerEventType.TRIGGER_DELETED,
      this.createEventValidatingConsumer(onDeleted, this.actionTriggerEventParser.parseTriggerDeletedEvent.bind(this.actionTriggerEventParser))
    )
  }

  private createEventValidatingConsumer<T>(consumer: (event: T) => void, parser: (maybeEvent: unknown) => T): EventConsumer {
    return (event: TypedEvent) => {
      try {
        const activationEvent: T = parser(event)
        consumer(activationEvent)
      } catch (error) {
        this.logger.data({ error, event }).error('Failed to parse ActionTrigger event.')
      }
    }
  }
}
