import { Trigger } from '../models/trigger'
import { KeyboardTriggerData } from '../models/keyboard-trigger-data'

export abstract class TriggerParser {
  public abstract parseTriggerData(data: unknown): KeyboardTriggerData
  public abstract parseTriggers(triggers: unknown): Trigger[]
  public abstract parseTrigger(trigger: unknown): Trigger
}
