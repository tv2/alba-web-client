import { TriggerStateService } from './trigger-state.service'
import { TriggerService } from '../../shared/abstractions/trigger.service'
import { ConnectionStatusObserver } from './connection-status-observer.service'
import { TriggerEventObserver } from './trigger-event-observer.service'
import { instance, mock, when } from '@typestrong/ts-mockito'
import { of } from 'rxjs'
import { NotificationService } from '../../shared/services/notification.service'

describe(TriggerStateService.name, () => {
  it('should be created', () => {
    const triggerService: TriggerService = mock<TriggerService>()
    when(triggerService.getTriggers()).thenReturn(of([]))

    const connectionStatusObserver: ConnectionStatusObserver = mock(ConnectionStatusObserver)
    const triggerEventObserver: TriggerEventObserver = mock(TriggerEventObserver)
    const testee: TriggerStateService = new TriggerStateService(instance(triggerService), instance(connectionStatusObserver), instance(mock(NotificationService)), instance(triggerEventObserver))

    expect(testee).toBeTruthy()
  })
})
