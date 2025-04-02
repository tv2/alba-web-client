import { Action } from '../models/action'
import { Tv2Binding } from '../models/tv2-action'

export abstract class Tv2ActionParser {
  public abstract parseTv2Action(action: Action): Tv2Binding
}
