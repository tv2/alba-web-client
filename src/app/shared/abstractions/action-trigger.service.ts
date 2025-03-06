import { Observable } from 'rxjs'
import { Trigger } from '../models/action-trigger'

export abstract class ActionTriggerService {
  public abstract getActionTriggers(): Observable<Trigger[]>
  public abstract createActionTrigger(actionTrigger: Trigger): Observable<void>
  public abstract updateActionTrigger(actionTrigger: Trigger): Observable<void>
  public abstract deleteActionTrigger(actionTriggerId: string): Observable<void>
}
