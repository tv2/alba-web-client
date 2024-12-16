import { Injectable } from '@angular/core'
import { EventConsumer, EventObserver, EventSubscription, TypedEvent } from '../../../event-system/abstractions/event-observer.service'
import { PanelConfigurationEventParser } from './panel-configuration-event-parser.service'
import { PanelConfigurationCreatedEvent, PanelConfigurationDeletedEvent, PanelConfigurationUpdatedEvent } from '../models/panel-event'
import { PanelEventType } from '../models/panel-event-type'
import { Logger } from '../../../core/abstractions/logger.service'

@Injectable()
export class PanelConfigurationEventObserver {
  constructor(
    private readonly eventObserver: EventObserver,
    private readonly panelConfigurationEventParser: PanelConfigurationEventParser,
    private readonly logger: Logger
  ) {}

  public subscribeToPanelConfigurationCreated(onCreated: (event: PanelConfigurationCreatedEvent) => void): EventSubscription {
    return this.eventObserver.subscribe(
      PanelEventType.PANEL_CONFIGURATION_CREATED,
      this.createEventValidatingConsumer(onCreated, this.panelConfigurationEventParser.parsePanelConfigurationCreatedEvent.bind(this.panelConfigurationEventParser))
    )
  }

  public subscribeToPanelConfigurationUpdated(onUpdated: (event: PanelConfigurationUpdatedEvent) => void): EventSubscription {
    return this.eventObserver.subscribe(
      PanelEventType.PANEL_CONFIGURATION_UPDATED,
      this.createEventValidatingConsumer(onUpdated, this.panelConfigurationEventParser.parsePanelConfigurationUpdatedEvent.bind(this.panelConfigurationEventParser))
    )
  }

  public subscribeToPanelConfigurationDeleted(onDeleted: (event: PanelConfigurationDeletedEvent) => void): EventSubscription {
    return this.eventObserver.subscribe(
      PanelEventType.PANEL_CONFIGURATION_DELETED,
      this.createEventValidatingConsumer(onDeleted, this.panelConfigurationEventParser.parsePanelConfigurationDeletedEvent.bind(this.panelConfigurationEventParser))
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
