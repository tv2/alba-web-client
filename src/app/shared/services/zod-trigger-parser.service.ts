import { Injectable } from '@angular/core'
import { TriggerParser } from '../abstractions/trigger-parser.service'
import { Trigger } from '../models/trigger'
import * as zod from 'zod'
import { Keys } from 'src/app/keyboard/value-objects/key-binding'
import { KeyEventType } from 'src/app/keyboard/value-objects/key-event-type'
import { KeyboardTriggerData } from '../models/keyboard-trigger-data'
import { TriggerType } from '../enums/trigger-type'

@Injectable()
export class ZodActionTriggerParser extends TriggerParser {
  constructor() {
    super()
  }

  private readonly zodActionTriggerDataParser = zod.object({
    keys: zod.string().array().min(1) as unknown as zod.ZodType<Keys>,
    mappedToKeys: zod.string().array().optional() as unknown as zod.ZodType<Keys>,
    triggerOn: zod.nativeEnum(KeyEventType),
    label: zod.string(),
    overrideColor: zod.string().default(''),
  })

  private readonly zodActionTriggerParser = zod.object({
    id: zod.string().min(1),
    actionId: zod.string().min(1),
    type: zod.literal(TriggerType.ACTION),
    actionArguments: zod.number().or(zod.string()),
    data: zod
      .object({})
      .passthrough()
      .transform((data: unknown) => this.parseTriggerData(data)),
  })

  private readonly zodMacroTriggerParser = zod.object({
    id: zod.string().min(1),
    type: zod.literal(TriggerType.MACRO),
    macroId: zod.string().min(1),
    data: zod
      .object({})
      .passthrough()
      .transform((data: unknown) => this.parseTriggerData(data)),
  })

  private readonly triggerSchema = zod.discriminatedUnion('type', [this.zodActionTriggerParser, this.zodMacroTriggerParser])

  public parseTriggerData(data: unknown): KeyboardTriggerData {
    return this.zodActionTriggerDataParser.parse(data)
  }

  public parseTriggers(actionTriggers: Trigger[]): Trigger[] {
    return this.triggerSchema.array().parse(actionTriggers)
  }

  public parseTrigger(actionTriggers: Trigger): Trigger {
    return this.triggerSchema.parse(actionTriggers)
  }
}
