import { Injectable } from '@angular/core'
import { PanelConfigurationParser } from './panel-configuration-parser.service'
import { PanelConfigurationCreatedEvent, PanelConfigurationDeletedEvent, PanelConfigurationUpdatedEvent } from '../models/panel-event'
import * as zod from 'zod'
import { PanelEventType } from '../models/panel-event-type'

@Injectable()
export class PanelConfigurationEventParser {
  constructor(private readonly panelConfigurationParser: PanelConfigurationParser) {}

  public parsePanelConfigurationCreatedEvent(event: unknown): PanelConfigurationCreatedEvent {
    return zod
      .object({
        type: zod.literal(PanelEventType.PANEL_CONFIGURATION_CREATED),
        timestamp: zod.number(),
        panelConfiguration: zod
          .object({})
          .passthrough()
          .transform(panelConfiguration => this.panelConfigurationParser.parsePanelConfiguration(panelConfiguration)),
      })
      .parse(event)
  }

  public parsePanelConfigurationUpdatedEvent(event: unknown): PanelConfigurationUpdatedEvent {
    return zod
      .object({
        type: zod.literal(PanelEventType.PANEL_CONFIGURATION_UPDATED),
        timestamp: zod.number(),
        panelConfiguration: zod
          .object({})
          .passthrough()
          .transform(panelConfiguration => this.panelConfigurationParser.parsePanelConfiguration(panelConfiguration)),
      })
      .parse(event)
  }

  public parsePanelConfigurationDeletedEvent(event: unknown): PanelConfigurationDeletedEvent {
    return zod
      .object({
        type: zod.literal(PanelEventType.PANEL_CONFIGURATION_DELETED),
        timestamp: zod.number(),
        panelConfigurationId: zod.string(),
      })
      .parse(event)
  }
}
