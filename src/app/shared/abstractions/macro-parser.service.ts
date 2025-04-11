import { Macro } from '../models/macro'

export abstract class MacroParser {
  public abstract parseMacro(macro: unknown): Macro
  public abstract parseMacros(macro: unknown): Macro[]
}
