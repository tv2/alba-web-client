import { Injectable } from '@angular/core'
import { PanelInputModifierParser } from './panel-input-modifier-parser.service'
import { PanelInputModifierCreatedEvent, PanelInputModifierDeletedEvent } from '../models/panel-event'
import * as zod from 'zod'
import { PanelEventType } from '../models/panel-event-type'

@Injectable()
export class PanelInputModifierEventParser {
  constructor(private readonly panelInputModifierParser: PanelInputModifierParser) {}

  public parsePanelInputModifierCreatedEvent(event: unknown): PanelInputModifierCreatedEvent {
    return zod
      .object({
        type: zod.literal(PanelEventType.PANEL_INPUT_MODIFIER_CREATED),
        timestamp: zod.number(),
        panelInputModifier: zod
          .object({})
          .passthrough()
          .transform(panelInputModifier => this.panelInputModifierParser.parsePanelInputModifier(panelInputModifier)),
      })
      .parse(event)
  }

  public parsePanelInputModifierDeletedEvent(event: unknown): PanelInputModifierDeletedEvent {
    return zod
      .object({
        type: zod.literal(PanelEventType.PANEL_INPUT_MODIFIER_DELETED),
        timestamp: zod.number(),
        panelInputModifierId: zod.string().min(1),
      })
      .parse(event)
  }
}
