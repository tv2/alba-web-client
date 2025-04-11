import { Injectable } from '@angular/core'
import { EventConsumer, EventObserver, EventSubscription, TypedEvent } from '../../event-system/abstractions/event-observer.service'
import { MacroCreatedEvent, MacroDeletedEvent, MacroUpdatedEvent } from '../models/macro-event'
import { MacroEventType } from '../models/macro-event-type'
import { MacroEventParser } from '../abstractions/macro-event-parser'
import { Logger } from '../abstractions/logger.service'

@Injectable()
export class MacroEventObserver {
  private readonly logger: Logger

  constructor(
    private readonly eventObserver: EventObserver,
    private readonly macroEventParser: MacroEventParser,
    logger: Logger
  ) {
    this.logger = logger.tag('MacroEventObserver')
  }

  public subscribeToMacroCreated(onCreated: (event: MacroCreatedEvent) => void): EventSubscription {
    return this.eventObserver.subscribe(MacroEventType.MACRO_CREATED, this.createEventValidatingConsumer(onCreated, this.macroEventParser.parseMacroCreatedEvent.bind(this.macroEventParser)))
  }

  public subscribeToMacroUpdated(onUpdated: (event: MacroUpdatedEvent) => void): EventSubscription {
    return this.eventObserver.subscribe(MacroEventType.MACRO_UPDATED, this.createEventValidatingConsumer(onUpdated, this.macroEventParser.parseMacroUpdatedEvent.bind(this.macroEventParser)))
  }

  public subscribeToMacroDeleted(onDeleted: (event: MacroDeletedEvent) => void): EventSubscription {
    return this.eventObserver.subscribe(MacroEventType.MACRO_DELETED, this.createEventValidatingConsumer(onDeleted, this.macroEventParser.parseMacroDeletedEvent.bind(this.macroEventParser)))
  }

  private createEventValidatingConsumer<T>(consumer: (event: T) => void, parser: (maybeEvent: unknown) => T): EventConsumer {
    return (event: TypedEvent) => {
      try {
        const activationEvent: T = parser(event)
        consumer(activationEvent)
      } catch (error) {
        this.logger.data({ error, event }).error('Failed to parse Macro event.')
      }
    }
  }
}
