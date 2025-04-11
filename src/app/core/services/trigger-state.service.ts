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
  private readonly triggersSubject: BehaviorSubject<Trigger[]> = new BehaviorSubject<Trigger[]>([])

  constructor(
    private readonly triggerService: TriggerService,
    private readonly connectionStatusObserver: ConnectionStatusObserver,
    private readonly notificationService: NotificationService,
    private readonly triggerEventObserver: TriggerEventObserver
  ) {
    this.connectionStatusObserver.subscribeToReconnect(() => this.resetTriggers())
    this.resetTriggers()
    this.subscribeToTriggerEvents()
  }

  private resetTriggers(): void {
    this.triggerService.getTriggers().subscribe(triggers => this.triggersSubject.next(triggers))
  }

  private subscribeToTriggerEvents(): void {
    this.triggerEventObserver.subscribeToTriggerCreated((triggerCreatedEvent: TriggerCreatedEvent) => this.createTriggerFromEvent(triggerCreatedEvent))
    this.triggerEventObserver.subscribeToTriggerUpdated((triggerUpdatedEvent: TriggerUpdatedEvent) => this.updateTriggerFromEvent(triggerUpdatedEvent))
    this.triggerEventObserver.subscribeToTriggerDeleted((triggerDeletedEvent: TriggerDeletedEvent) => this.removeTriggerFromEvent(triggerDeletedEvent))
  }

  private updateTriggerFromEvent(triggerUpdatedEvent: TriggerUpdatedEvent): void {
    const triggers: Trigger[] = this.triggersSubject.value
    const index: number = triggers.findIndex(trigger => trigger.id === triggerUpdatedEvent.trigger.id)
    if (index === -1) {
      this.notificationService.createErrorNotification($localize`triggers.update-shortcut.error`)
      return
    }
    triggers[index] = triggerUpdatedEvent.trigger
    this.triggersSubject.next(triggers)
  }

  private removeTriggerFromEvent(triggerDeletedEvent: TriggerDeletedEvent): void {
    const triggers: Trigger[] = this.triggersSubject.value
    const index: number = triggers.findIndex(trigger => trigger.id === triggerDeletedEvent.triggerId)
    if (index === -1) {
      // Trigger is already deleted from the state.
      return
    }
    triggers.splice(index, 1)
    this.triggersSubject.next(triggers)
  }

  private createTriggerFromEvent(triggerCreatedEvent: TriggerCreatedEvent): void {
    const updatedTriggers: Trigger[] = [...this.triggersSubject.value, triggerCreatedEvent.trigger]
    this.triggersSubject.next(updatedTriggers)
  }

  public getTriggerObservable(): Observable<Trigger[]> {
    return this.triggersSubject.asObservable()
  }
}
