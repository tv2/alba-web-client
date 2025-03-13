import { Injectable } from '@angular/core'
import { MacroEventParser } from '../abstractions/macro-event-parser'
import { MacroCreatedEvent, MacroDeletedEvent, MacroUpdatedEvent } from '../models/macro-event'
import * as zod from 'zod'
import { MacroEventType } from '../models/macro-event-type'
import { MacroParser } from '../../shared/abstractions/macro-parser.service'

@Injectable()
export class ZodMacroEventParser implements MacroEventParser {
  constructor(private readonly macroParser: MacroParser) {}
  public parseMacroCreatedEvent(event: unknown): MacroCreatedEvent {
    return zod
      .object({
        type: zod.literal(MacroEventType.MACRO_CREATED),
        timestamp: zod.number(),
        macro: zod
          .object({})
          .passthrough()
          .transform((macro: unknown) => this.macroParser.parseMacro(macro)),
      })
      .parse(event)
  }

  public parseMacroUpdatedEvent(event: unknown): MacroUpdatedEvent {
    return zod
      .object({
        type: zod.literal(MacroEventType.MACRO_UPDATED),
        timestamp: zod.number(),
        macro: zod
          .object({})
          .passthrough()
          .transform((macro: unknown) => this.macroParser.parseMacro(macro)),
      })
      .parse(event)
  }

  public parseMacroDeletedEvent(event: unknown): MacroDeletedEvent {
    return zod
      .object({
        type: zod.literal(MacroEventType.MACRO_DELETED),
        timestamp: zod.number(),
        macroId: zod.string(),
      })
      .parse(event)
  }
}
