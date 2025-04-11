import { Injectable } from '@angular/core'
import * as zod from 'zod'
import { Macro, OperationType } from '../models/macro'
import { MacroParser } from '../abstractions/macro-parser.service'

const actionOperationSchema = zod.object({
  type: zod.nativeEnum(OperationType),
  delayNextOperationMs: zod.number(),
  actionId: zod.string(),
})

@Injectable()
export class ZodMacroParser extends MacroParser {
  private readonly zodMacroSchema = zod.object({
    id: zod.string(),
    name: zod.string(),
    operations: zod.array(actionOperationSchema),
  })

  public parseMacro(macro: unknown): Macro {
    return this.zodMacroSchema.parse(macro)
  }

  public parseMacros(macro: unknown): Macro[] {
    return this.zodMacroSchema.array().parse(macro)
  }
}
