import { Injectable } from '@angular/core'
import { BehaviorSubject, Observable } from 'rxjs'
import { Trigger } from '../../shared/models/trigger'
import { ConnectionStatusObserver } from './connection-status-observer.service'
import { TriggerService } from '../../shared/abstractions/trigger.service'
import { TriggerCreatedEvent, TriggerDeletedEvent, TriggerUpdatedEvent } from '../models/trigger-event'
import { TriggerEventObserver } from './trigger-event-observer.service'
import { NotificationService } from '../../shared/services/notification.service'

@Injectable()
export class TriggerStateService {
  private readonly actionTriggersSubject: BehaviorSubject<Trigger[]> = new BehaviorSubject<Trigger[]>([])

  constructor(
    private readonly actionTriggerService: TriggerService,
    private readonly connectionStatusObserver: ConnectionStatusObserver,
    private readonly notificationService: NotificationService,
    private readonly actionTriggerEventObserver: TriggerEventObserver
  ) {
    this.connectionStatusObserver.subscribeToReconnect(() => this.resetActionTriggers())
    this.resetActionTriggers()
    this.subscribeToActionTriggerEvents()
  }

  private resetActionTriggers(): void {
    this.actionTriggerService.getTriggers().subscribe(actionTriggers => this.actionTriggersSubject.next(actionTriggers))
  }

  private subscribeToActionTriggerEvents(): void {
    this.actionTriggerEventObserver.subscribeToActionTriggerCreated((actionTriggerCreatedEvent: TriggerCreatedEvent) => this.createActionTriggerFromEvent(actionTriggerCreatedEvent))
    this.actionTriggerEventObserver.subscribeToActionTriggerUpdated((actionTriggerUpdatedEvent: TriggerUpdatedEvent) => this.updateActionTriggerFromEvent(actionTriggerUpdatedEvent))
    this.actionTriggerEventObserver.subscribeToActionTriggerDeleted((actionTriggerDeletedEvent: TriggerDeletedEvent) => this.removeActionTriggerFromEvent(actionTriggerDeletedEvent))
  }

  private updateActionTriggerFromEvent(actionTriggerUpdatedEvent: TriggerUpdatedEvent): void {
    const actionTriggers: Trigger[] = this.actionTriggersSubject.value
    const index: number = actionTriggers.findIndex(actionTrigger => actionTrigger.id === actionTriggerUpdatedEvent.trigger.id)
    if (index === -1) {
      this.notificationService.createErrorNotification($localize`action-triggers.update-shortcut.error`)
      return
    }
    actionTriggers[index] = actionTriggerUpdatedEvent.trigger
    this.actionTriggersSubject.next(actionTriggers)
  }

  private removeActionTriggerFromEvent(actionTriggerDeletedEvent: TriggerDeletedEvent): void {
    const actionTriggers: Trigger[] = this.actionTriggersSubject.value
    const index: number = actionTriggers.findIndex(actionTrigger => actionTrigger.id === actionTriggerDeletedEvent.triggerId)
    if (index === -1) {
      // ActionTrigger is already deleted from the state.
      return
    }
    actionTriggers.splice(index, 1)
    this.actionTriggersSubject.next(actionTriggers)
  }

  private createActionTriggerFromEvent(actionTriggerCreatedEvent: TriggerCreatedEvent): void {
    const updatedActionTriggers: Trigger[] = [...this.actionTriggersSubject.value, actionTriggerCreatedEvent.trigger]
    this.actionTriggersSubject.next(updatedActionTriggers)
  }

  public getActionTriggerObservable(): Observable<Trigger[]> {
    return this.actionTriggersSubject.asObservable()
  }
}
