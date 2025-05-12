import { ActionTrigger, MacroTrigger } from '../../../shared/models/trigger'
import { Tv2PartAction } from '../../../shared/models/tv2-action'
import { Macro } from '../../../shared/models/macro'
import { KeyboardTriggerData } from '../../../shared/models/keyboard-trigger-data'

export enum KeyboardMappingType {
  ACTION = 'ACTION',
  MACRO = 'MACRO',
}

export type KeyboardMapping = ActionKeyboardMapping<KeyboardTriggerData> | MacroKeyboardMapping<KeyboardTriggerData>

export interface ActionKeyboardMapping<T = unknown> {
  type: KeyboardMappingType.ACTION
  trigger: ActionTrigger<T>
  action: Tv2PartAction
}

export interface MacroKeyboardMapping<T = unknown> {
  type: KeyboardMappingType.MACRO
  trigger: MacroTrigger<T>
  macro: Macro
}
