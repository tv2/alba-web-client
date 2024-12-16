import { Injectable } from '@angular/core'
import { EventConsumer, EventObserver, EventSubscription, TypedEvent } from '../../../event-system/abstractions/event-observer.service'
import { Logger } from '../../../core/abstractions/logger.service'
import { PanelInputModifierCreatedEvent, PanelInputModifierDeletedEvent } from '../models/panel-event'
import { PanelEventType } from '../models/panel-event-type'
import { PanelInputModifierEventParser } from './panel-input-modifier-event-parser.service'

@Injectable()
export class PanelInputModifierEventObserver {
  constructor(
    private readonly eventObserver: EventObserver,
    private readonly panelInputModifierEventParser: PanelInputModifierEventParser,
    private readonly logger: Logger
  ) {}

  public subscribeToPanelInputModifierCreated(onCreated: (event: PanelInputModifierCreatedEvent) => void): EventSubscription {
    return this.eventObserver.subscribe(
      PanelEventType.PANEL_INPUT_MODIFIER_CREATED,
      this.createEventValidatingConsumer(onCreated, this.panelInputModifierEventParser.parsePanelInputModifierCreatedEvent.bind(this.panelInputModifierEventParser))
    )
  }

  public subscribeToPanelInputModifierDeleted(onDeleted: (event: PanelInputModifierDeletedEvent) => void): EventSubscription {
    return this.eventObserver.subscribe(
      PanelEventType.PANEL_INPUT_MODIFIER_DELETED,
      this.createEventValidatingConsumer(onDeleted, this.panelInputModifierEventParser.parsePanelInputModifierDeletedEvent.bind(this.panelInputModifierEventParser))
    )
  }

  private createEventValidatingConsumer<T>(consumer: (event: T) => void, parser: (maybeEvent: unknown) => T): EventConsumer {
    return (event: TypedEvent) => {
      try {
        const activationEvent: T = parser(event)
        consumer(activationEvent)
      } catch (error) {
        this.logger.data({ error, event }).error('Failed to parse Panel event.')
      }
    }
  }
}
