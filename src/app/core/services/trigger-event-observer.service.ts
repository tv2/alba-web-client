import { Injectable } from '@angular/core'
import { EventConsumer, EventObserver, EventSubscription, TypedEvent } from '../../event-system/abstractions/event-observer.service'
import { TriggerCreatedEvent, TriggerDeletedEvent, TriggerUpdatedEvent } from '../models/trigger-event'
import { TriggerEventType } from '../models/trigger-event-type'
import { TriggerEventParser } from '../abstractions/trigger-event-parser'
import { Logger } from '../abstractions/logger.service'

@Injectable()
export class TriggerEventObserver {
  private readonly logger: Logger

  constructor(
    private readonly eventObserver: EventObserver,
    private readonly triggerEventParser: TriggerEventParser,
    logger: Logger
  ) {
    this.logger = logger.tag('TriggerEventObserver')
  }

  public subscribeToActionTriggerCreated(onCreated: (event: TriggerCreatedEvent) => void): EventSubscription {
    return this.eventObserver.subscribe(TriggerEventType.TRIGGER_CREATED, this.createEventValidatingConsumer(onCreated, this.triggerEventParser.parseTriggerCreatedEvent.bind(this.triggerEventParser)))
  }

  public subscribeToActionTriggerUpdated(onUpdated: (event: TriggerUpdatedEvent) => void): EventSubscription {
    return this.eventObserver.subscribe(TriggerEventType.TRIGGER_UPDATED, this.createEventValidatingConsumer(onUpdated, this.triggerEventParser.parseTriggerUpdatedEvent.bind(this.triggerEventParser)))
  }

  public subscribeToActionTriggerDeleted(onDeleted: (event: TriggerDeletedEvent) => void): EventSubscription {
    return this.eventObserver.subscribe(TriggerEventType.TRIGGER_DELETED, this.createEventValidatingConsumer(onDeleted, this.triggerEventParser.parseTriggerDeletedEvent.bind(this.triggerEventParser)))
  }

  private createEventValidatingConsumer<T>(consumer: (event: T) => void, parser: (maybeEvent: unknown) => T): EventConsumer {
    return (event: TypedEvent) => {
      try {
        const activationEvent: T = parser(event)
        consumer(activationEvent)
      } catch (error) {
        this.logger.data({ error, event }).error('Failed to parse Trigger event.')
      }
    }
  }
}
