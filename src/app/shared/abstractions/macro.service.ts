import { Observable } from 'rxjs'
import { Macro } from '../models/macro'

export abstract class MacroService {
  public abstract getMacros(): Observable<Macro[]>
}
