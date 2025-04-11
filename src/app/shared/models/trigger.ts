import { KeyboardTriggerData } from './keyboard-trigger-data'
import { TriggerType } from '../enums/trigger-type'

export type Trigger = ActionTrigger<KeyboardTriggerData> | MacroTrigger<KeyboardTriggerData>

interface BaseTrigger<T = unknown> {
  id: string
  type: TriggerType
  data: T
}

export interface ActionTrigger<T = unknown> extends BaseTrigger<T> {
  type: TriggerType.ACTION
  actionId: string
  actionArguments?: string | number
}

export interface MacroTrigger<T = unknown> extends BaseTrigger<T> {
  type: TriggerType.MACRO
  macroId: string
}
