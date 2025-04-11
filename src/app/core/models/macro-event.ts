import { TypedEvent } from '../../event-system/abstractions/event-observer.service'
import { MacroEventType } from './macro-event-type'
import { Macro } from '../../shared/models/macro'

export interface MacroEvent extends TypedEvent {
  type: MacroEventType
}

export interface MacroCreatedEvent extends MacroEvent {
  type: MacroEventType.MACRO_CREATED
  macro: Macro
}

export interface MacroUpdatedEvent extends MacroEvent {
  type: MacroEventType.MACRO_UPDATED
  macro: Macro
}

export interface MacroDeletedEvent extends MacroEvent {
  type: MacroEventType.MACRO_DELETED
  macroId: string
}
