import { Macro } from './macro'
import { Tv2Action } from './tv2-action'

export type KeyboardShortcutBinding = ActionKeyboardShortcutBinding | MacroKeyboardShortcutBinding

export enum KeyboardShortcutBindingType {
  ACTION_BINDING = 'ACTION_BINDING',
  MACRO_BINDING = 'MACRO_BINDING',
}

export interface ActionKeyboardShortcutBinding {
  bindingType: KeyboardShortcutBindingType.ACTION_BINDING
  binding: Tv2Action
}

export interface MacroKeyboardShortcutBinding {
  bindingType: KeyboardShortcutBindingType.MACRO_BINDING
  binding: Macro
}
