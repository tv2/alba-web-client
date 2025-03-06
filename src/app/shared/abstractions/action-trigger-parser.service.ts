import { Trigger } from '../models/action-trigger'
import { KeyboardTriggerData } from '../models/keyboard-trigger-data'

export abstract class ActionTriggerParser {
  public abstract parseActionTriggerData(data: unknown): KeyboardTriggerData
  public abstract parseActionTriggers(actionTriggers: unknown): Trigger[]
  public abstract parseActionTrigger(actionTrigger: unknown): Trigger
}
