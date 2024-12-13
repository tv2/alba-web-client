import { Injectable } from '@angular/core'
import { PanelLayoutConfigurationParser } from './panel-layout-configuration-parser.service'
import { PanelLayoutConfigurationCreatedEvent, PanelLayoutConfigurationDeletedEvent, PanelLayoutConfigurationUpdatedEvent } from '../models/panel-event'
import * as zod from 'zod'
import { PanelEventType } from '../models/panel-event-type'

@Injectable()
export class PanelLayoutConfigurationEventParser {
  constructor(private readonly panelLayoutConfigurationParser: PanelLayoutConfigurationParser) {}

  public parsePanelLayoutConfigurationCreateEvent(event: unknown): PanelLayoutConfigurationCreatedEvent {
    return zod
      .object({
        type: zod.literal(PanelEventType.PANEL_LAYOUT_CONFIGURATION_CREATED),
        timestamp: zod.number(),
        panelLayoutConfiguration: zod
          .object({})
          .passthrough()
          .transform(panelLayoutConfiguration => this.panelLayoutConfigurationParser.parsePanelLayoutConfiguration(panelLayoutConfiguration)),
      })
      .parse(event)
  }

  public parsePanelLayoutConfigurationUpdatedEvent(event: unknown): PanelLayoutConfigurationUpdatedEvent {
    return zod
      .object({
        type: zod.literal(PanelEventType.PANEL_LAYOUT_CONFIGURATION_UPDATED),
        timestamp: zod.number(),
        panelLayoutConfiguration: zod
          .object({})
          .passthrough()
          .transform(panelLayoutConfiguration => this.panelLayoutConfigurationParser.parsePanelLayoutConfiguration(panelLayoutConfiguration)),
      })
      .parse(event)
  }

  public parsePanelLayoutConfigurationDeletedEvent(event: unknown): PanelLayoutConfigurationDeletedEvent {
    return zod
      .object({
        type: zod.literal(PanelEventType.PANEL_LAYOUT_CONFIGURATION_DELETED),
        timestamp: zod.number(),
        panelLayoutConfigurationId: zod.string(),
      })
      .parse(event)
  }
}
