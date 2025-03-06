import { TriggerStateService } from './trigger-state.service'
import { TriggerService } from '../../shared/abstractions/trigger.service'
import { ConnectionStatusObserver } from './connection-status-observer.service'
import { ActionTriggerEventObserver } from './action-trigger-event-observer.service'
import { instance, mock, when } from '@typestrong/ts-mockito'
import { of } from 'rxjs'
import { NotificationService } from '../../shared/services/notification.service'

describe(TriggerStateService.name, () => {
  it('should be created', () => {
    const actionTriggerService: TriggerService = mock<TriggerService>()
    when(actionTriggerService.getTriggers()).thenReturn(of([]))

    const connectionStatusObserver: ConnectionStatusObserver = mock(ConnectionStatusObserver)
    const actionTriggerEventObserver: ActionTriggerEventObserver = mock(ActionTriggerEventObserver)
    const testee: TriggerStateService = new TriggerStateService(
      instance(actionTriggerService),
      instance(connectionStatusObserver),
      instance(mock(NotificationService)),
      instance(actionTriggerEventObserver)
    )

    expect(testee).toBeTruthy()
  })
})
