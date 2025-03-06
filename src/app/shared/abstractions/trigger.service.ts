import { Observable } from 'rxjs'
import { Trigger } from '../models/trigger'

export abstract class TriggerService {
  public abstract getTriggers(): Observable<Trigger[]>
  public abstract createTrigger(trigger: Trigger): Observable<void>
  public abstract updateTrigger(trigger: Trigger): Observable<void>
  public abstract deleteTrigger(triggerId: string): Observable<void>
}
