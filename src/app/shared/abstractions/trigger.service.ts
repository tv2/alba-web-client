import { Observable } from 'rxjs'
import { Trigger } from '../models/trigger'

export abstract class TriggerService {
  public abstract getTriggers(): Observable<Trigger[]>
  public abstract createTrigger(actionTrigger: Trigger): Observable<void>
  public abstract updateTrigger(actionTrigger: Trigger): Observable<void>
  public abstract deleteTrigger(actionTriggerId: string): Observable<void>
}
