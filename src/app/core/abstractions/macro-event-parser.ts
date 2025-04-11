import { Injectable } from '@angular/core'
import { MacroCreatedEvent, MacroDeletedEvent, MacroUpdatedEvent } from '../models/macro-event'

@Injectable()
export abstract class MacroEventParser {
  public abstract parseMacroCreatedEvent(event: unknown): MacroCreatedEvent
  public abstract parseMacroUpdatedEvent(event: unknown): MacroUpdatedEvent
  public abstract parseMacroDeletedEvent(event: unknown): MacroDeletedEvent
}
