import { Injectable } from '@angular/core'
import { EventConsumer, EventObserver, EventSubscription, TypedEvent } from '../../../event-system/abstractions/event-observer.service'
import { PanelLayoutConfigurationEventParser } from './panel-layout-configuration-event-parser.service'
import { Logger } from '../../../core/abstractions/logger.service'
import { PanelLayoutConfigurationCreatedEvent, PanelLayoutConfigurationDeletedEvent, PanelLayoutConfigurationUpdatedEvent } from '../models/panel-event'
import { PanelEventType } from '../models/panel-event-type'

@Injectable()
export class PanelLayoutConfigurationEventObserver {
  constructor(
    private readonly eventObserver: EventObserver,
    private readonly panelLayoutConfigurationEventParser: PanelLayoutConfigurationEventParser,
    private readonly logger: Logger
  ) {}

  public subscribeToPanelLayoutConfigurationCreated(onCreated: (event: PanelLayoutConfigurationCreatedEvent) => void): EventSubscription {
    return this.eventObserver.subscribe(
      PanelEventType.PANEL_LAYOUT_CONFIGURATION_CREATED,
      this.createEventValidatingConsumer(onCreated, this.panelLayoutConfigurationEventParser.parsePanelLayoutConfigurationCreateEvent.bind(this.panelLayoutConfigurationEventParser))
    )
  }

  public subscribeToPanelLayoutConfigurationUpdated(onUpdated: (event: PanelLayoutConfigurationUpdatedEvent) => void): EventSubscription {
    return this.eventObserver.subscribe(
      PanelEventType.PANEL_LAYOUT_CONFIGURATION_UPDATED,
      this.createEventValidatingConsumer(onUpdated, this.panelLayoutConfigurationEventParser.parsePanelLayoutConfigurationUpdatedEvent.bind(this.panelLayoutConfigurationEventParser))
    )
  }

  public subscribeToPanelLayoutConfigurationDeleted(onDeleted: (event: PanelLayoutConfigurationDeletedEvent) => void): EventSubscription {
    return this.eventObserver.subscribe(
      PanelEventType.PANEL_LAYOUT_CONFIGURATION_DELETED,
      this.createEventValidatingConsumer(onDeleted, this.panelLayoutConfigurationEventParser.parsePanelLayoutConfigurationDeletedEvent.bind(this.panelLayoutConfigurationEventParser))
    )
  }

  private createEventValidatingConsumer<T>(consumer: (event: T) => void, parser: (maybeEvent: unknown) => T): EventConsumer {
    return (event: TypedEvent) => {
      try {
        const activationEvent: T = parser(event)
        consumer(activationEvent)
      } catch (error) {
        this.logger.data({ error, event }).error('Failed to parse PanelLayout event.')
      }
    }
  }
}
