import { Injectable } from '@angular/core'
import { BehaviorSubject, Observable } from 'rxjs'
import { Trigger } from '../../shared/models/action-trigger'
import { ConnectionStatusObserver } from './connection-status-observer.service'
import { ActionTriggerService } from '../../shared/abstractions/action-trigger.service'
import { ActionTriggerCreatedEvent, ActionTriggerDeletedEvent, ActionTriggerUpdatedEvent } from '../models/action-trigger-event'
import { ActionTriggerEventObserver } from './action-trigger-event-observer.service'
import { NotificationService } from '../../shared/services/notification.service'

@Injectable()
export class ActionTriggerStateService {
  private readonly actionTriggersSubject: BehaviorSubject<Trigger[]> = new BehaviorSubject<Trigger[]>([])

  constructor(
    private readonly actionTriggerService: ActionTriggerService,
    private readonly connectionStatusObserver: ConnectionStatusObserver,
    private readonly notificationService: NotificationService,
    private readonly actionTriggerEventObserver: ActionTriggerEventObserver
  ) {
    this.connectionStatusObserver.subscribeToReconnect(() => this.resetActionTriggers())
    this.resetActionTriggers()
    this.subscribeToActionTriggerEvents()
  }

  private resetActionTriggers(): void {
    this.actionTriggerService.getActionTriggers().subscribe(actionTriggers => this.actionTriggersSubject.next(actionTriggers))
  }

  private subscribeToActionTriggerEvents(): void {
    this.actionTriggerEventObserver.subscribeToActionTriggerCreated((actionTriggerCreatedEvent: ActionTriggerCreatedEvent) => this.createActionTriggerFromEvent(actionTriggerCreatedEvent))
    this.actionTriggerEventObserver.subscribeToActionTriggerUpdated((actionTriggerUpdatedEvent: ActionTriggerUpdatedEvent) => this.updateActionTriggerFromEvent(actionTriggerUpdatedEvent))
    this.actionTriggerEventObserver.subscribeToActionTriggerDeleted((actionTriggerDeletedEvent: ActionTriggerDeletedEvent) => this.removeActionTriggerFromEvent(actionTriggerDeletedEvent))
  }

  private updateActionTriggerFromEvent(actionTriggerUpdatedEvent: ActionTriggerUpdatedEvent): void {
    const actionTriggers: Trigger[] = this.actionTriggersSubject.value
    const index: number = actionTriggers.findIndex(actionTrigger => actionTrigger.id === actionTriggerUpdatedEvent.actionTrigger.id)
    if (index === -1) {
      this.notificationService.createErrorNotification($localize`action-triggers.update-shortcut.error`)
      return
    }
    actionTriggers[index] = actionTriggerUpdatedEvent.actionTrigger
    this.actionTriggersSubject.next(actionTriggers)
  }

  private removeActionTriggerFromEvent(actionTriggerDeletedEvent: ActionTriggerDeletedEvent): void {
    const actionTriggers: Trigger[] = this.actionTriggersSubject.value
    const index: number = actionTriggers.findIndex(actionTrigger => actionTrigger.id === actionTriggerDeletedEvent.actionTriggerId)
    if (index === -1) {
      // ActionTrigger is already deleted from the state.
      return
    }
    actionTriggers.splice(index, 1)
    this.actionTriggersSubject.next(actionTriggers)
  }

  private createActionTriggerFromEvent(actionTriggerCreatedEvent: ActionTriggerCreatedEvent): void {
    const updatedActionTriggers: Trigger[] = [...this.actionTriggersSubject.value, actionTriggerCreatedEvent.actionTrigger]
    this.actionTriggersSubject.next(updatedActionTriggers)
  }

  public getActionTriggerObservable(): Observable<Trigger[]> {
    return this.actionTriggersSubject.asObservable()
  }
}
