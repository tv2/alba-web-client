import { Macro } from './macro'
import { Tv2Action } from './tv2-action'

export type ShortcutBinding = ActionShortcutBinding | MacroShortcutBinding

export enum ShortcutBindingType {
  ACTION_BINDING = 'ACTION_BINDING',
  MACRO_BINDING = 'MACRO_BINDING',
}

export interface ActionShortcutBinding {
  bindingType: ShortcutBindingType.ACTION_BINDING
  binding: Tv2Action
}

export interface MacroShortcutBinding {
  bindingType: ShortcutBindingType.MACRO_BINDING
  binding: Macro
}
